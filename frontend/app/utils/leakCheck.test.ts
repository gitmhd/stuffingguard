import { afterEach, describe, expect, it, vi } from "vitest";
import { checkEmail, checkPassword, isEmail } from "./leakCheck";

// SHA-1("password") = 5BAA6 1E4C9B93F3F0682250B6CF8331B7EE68FD8
const SUFFIX = "1E4C9B93F3F0682250B6CF8331B7EE68FD8";
const OTHER = "003D68EB55068C33ACE09247EE4C639306B";

function mockFetch(body: string, status = 200) {
  const mock = vi.fn(async (url: string, init?: RequestInit) => {
    void url;
    void init;
    return new Response(body, { status });
  });
  vi.stubGlobal("fetch", mock);
  return mock;
}

afterEach(() => vi.unstubAllGlobals());

describe("checkPassword", () => {
  it("sends only the 5-character hash prefix", async () => {
    const mock = mockFetch(`${OTHER}:3`);
    await checkPassword("password");
    expect(mock).toHaveBeenCalledTimes(1);
    expect(mock.mock.calls[0][0]).toBe(
      "https://api.pwnedpasswords.com/range/5BAA6"
    );
    expect(JSON.stringify(mock.mock.calls[0])).not.toContain(SUFFIX);
  });

  it("reports how often a leaked password was seen", async () => {
    mockFetch(`${OTHER}:3\r\n${SUFFIX}:42\r\n`);
    expect(await checkPassword("password")).toEqual({
      status: "password",
      count: 42,
    });
  });

  it("is clear when the hash is absent or only padding", async () => {
    mockFetch(`${OTHER}:3`);
    expect(await checkPassword("password")).toEqual({ status: "clear" });
    mockFetch(`${OTHER}:3\r\n${SUFFIX}:0`);
    expect(await checkPassword("password")).toEqual({ status: "clear" });
  });
});

describe("checkPassword with unusable data", () => {
  it("is an error when the matching line is malformed", async () => {
    mockFetch(`${OTHER}:3\r\n${SUFFIX}:oops`);
    expect((await checkPassword("password")).status).toBe("error");
  });

  it("is an error, not a rejection, when the text can't be hashed", async () => {
    const mock = mockFetch(`${OTHER}:3`);
    expect((await checkPassword("\ud800")).status).toBe("error");
    expect(mock).not.toHaveBeenCalled();
  });
});

describe("checkEmail", () => {
  it("lists breaches", async () => {
    mockFetch(JSON.stringify({ breaches: [["Adobe", "Canva"]] }));
    expect(await checkEmail("a@example.com")).toEqual({
      status: "email",
      breaches: ["Adobe", "Canva"],
    });
  });

  it.each([200, 404])("is clear on 'Not found' with HTTP %i", async (status) => {
    mockFetch(JSON.stringify({ Error: "Not found", email: null }), status);
    expect(await checkEmail("a@example.com")).toEqual({ status: "clear" });
  });

  it("encodes the address in the URL", async () => {
    const mock = mockFetch("{}");
    await checkEmail("a/b?c@example.com");
    expect(mock.mock.calls[0][0]).toMatch(/\/a%2Fb%3Fc%40example\.com$/);
  });
});

describe.each([
  ["checkEmail", () => checkEmail("a@example.com")],
  ["checkPassword", () => checkPassword("password")],
])("%s never reports a failed check as clear", (_name, check) => {
  it.each([
    [429, "{}"],
    [500, "{}"],
    [503, "<html>down</html>"],
    [200, "<html>login</html>"],
    [200, "{}"],
    [200, ""],
  ])("HTTP %i with body %j", async (status, body) => {
    mockFetch(body, status);
    expect((await check()).status).toBe("error");
  });

  it("network failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    expect((await check()).status).toBe("error");
  });
});

describe("isEmail", () => {
  it("accepts addresses and rejects other text", () => {
    expect(isEmail("a@example.com")).toBe(true);
    expect(isEmail("hunter2")).toBe(false);
  });
});
