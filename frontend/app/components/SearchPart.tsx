"use client";

import { useState, type FormEvent } from "react";
import {
  checkEmail,
  checkPassword,
  isEmail,
  type CheckMode,
} from "../utils/leakCheck";
import { useLeakStore } from "../store/useLeakStore";
import { Eye, EyeOff } from "lucide-react";

function SearchPart() {
  const [inputValue, setInputValue] = useState("");
  const [mode, setMode] = useState<CheckMode>("email");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const { loading, setLeak, setLoading } = useLeakStore();

  const switchMode = (next: CheckMode) => {
    if (next === mode) return;
    setMode(next);
    setInputValue("");
    setFormError("");
    setShowPassword(false);
    setLeak(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    // The user picks the mode. Never guess it from the text: a password that
    // looks like an email would be sent to the email service unhashed.
    const value = mode === "email" ? inputValue.trim() : inputValue;
    if (!value) return;
    if (mode === "email" && !isEmail(value)) {
      // Don't leave an earlier "All Clear" next to an address we didn't check.
      setLeak(null);
      setFormError("Enter a valid email address.");
      return;
    }

    setFormError("");
    setLeak(null);
    setLoading(true);
    const result =
      mode === "email" ? await checkEmail(value) : await checkPassword(value);
    setLeak(result);
    setLoading(false);
    window.scrollBy({ top: 200, behavior: "smooth" });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div
        className="flex justify-center gap-2 mb-3"
        role="group"
        aria-label="What to check"
      >
        {(["email", "password"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            disabled={loading}
            onClick={() => switchMode(option)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-colors disabled:opacity-60 ${
              mode === option
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="check-input flex items-center gap-2 mb-2 md:min-w-md">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          {!loading && (
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              type={
                mode === "email" ? "email" : showPassword ? "text" : "password"
              }
              aria-label={mode === "email" ? "Email address" : "Password"}
              aria-invalid={!!formError}
              aria-describedby="check-note"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={`Enter ${
                mode === "email" ? "an email" : "a password"
              } to check`}
              className="w-full pl-10 pr-12 py-3 bg-gray-800 border border-gray-700 rounded-lg text-light focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          )}
          {!loading && mode === "password" && (
            <button
              onClick={() => setShowPassword(!showPassword)}
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-light transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          )}
          {loading && (
            <div className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-light flex items-center justify-center">
              <svg
                className="animate-spin h-5 w-5 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="disabled:opacity-60 md:px-6 md:py-3 px-3 py-3 bg-blue-600 hover:bg-blue-700 text-white md:font-semibold rounded-lg transition-colors"
        >
          Check
        </button>
      </div>

      {formError && (
        <p role="alert" className="text-sm text-red-400 mb-2">
          {formError}
        </p>
      )}
      <p id="check-note" className="text-text text-sm">
        {mode === "email"
          ? "Your email address is sent to XposedOrNot to look it up."
          : "Your password never leaves your browser. Only the first 5 characters of its hash are sent."}
      </p>
    </form>
  );
}

export default SearchPart;
