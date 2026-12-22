import SHA1 from "crypto-js/sha1";

export type CheckMode = "email" | "password";

export type LeakResult =
  | { status: "clear" }
  | { status: "email"; breaches: string[] }
  | { status: "password"; count: number }
  | { status: "error"; message: string };

const TIMEOUT_MS = 15_000;

const UNAVAILABLE =
  "We couldn't complete this check, so we can't say whether it was leaked. Please try again shortly.";
const RATE_LIMITED =
  "Too many checks in a short time. Please wait a minute and try again.";

function failure(status?: number): LeakResult {
  return {
    status: "error",
    message: status === 429 ? RATE_LIMITED : UNAVAILABLE,
  };
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Looks an email up in XposedOrNot. The full address is sent to that service.
 * Only an explicit "Not found" answer counts as clear.
 */
export async function checkEmail(email: string): Promise<LeakResult> {
  try {
    const res = await fetch(
      `https://api.xposedornot.com/v1/check-email/${encodeURIComponent(email)}`,
      { signal: AbortSignal.timeout(TIMEOUT_MS) }
    );
    // "Not found" has been served with both 200 and 404.
    if (!res.ok && res.status !== 404) return failure(res.status);

    const data = await res.json();
    const breaches = data?.breaches?.[0];
    if (res.ok && Array.isArray(breaches) && breaches.length > 0) {
      return { status: "email", breaches };
    }
    if (data?.Error === "Not found") return { status: "clear" };
    return failure();
  } catch {
    return failure();
  }
}

/**
 * Looks a password up in Pwned Passwords. Only the first 5 characters of its
 * SHA-1 hash leave the browser; the match happens locally.
 */
export async function checkPassword(password: string): Promise<LeakResult> {
  try {
    // Hashing throws on malformed Unicode, so it belongs inside the try.
    const hash = SHA1(password).toString().toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      // Pads responses so their size doesn't hint at which prefix was asked for.
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return failure(res.status);

    const lines = (await res.text()).trim().split(/\r?\n/);
    // Guards against a 200 that isn't a hash list, such as a captive portal.
    if (!lines.every((line) => /^[0-9A-F]{35}:\d+$/.test(line))) {
      return failure();
    }

    const match = lines.find((line) => line.startsWith(`${suffix}:`));
    const count = match ? Number(match.split(":")[1]) : 0;
    // Padding entries have a count of 0 and are not real matches.
    return count > 0 ? { status: "password", count } : { status: "clear" };
  } catch {
    return failure();
  }
}
