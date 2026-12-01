"use client";

import { useEffect, useState } from "react";

type ResendVerificationFormProps = {
  initialEmail?: string;
};

export default function ResendVerificationForm({
  initialEmail = "",
}: ResendVerificationFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setTimeout(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || cooldown > 0) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      // Handle backend rate limiting
      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("Retry-After"));

        const waitTime =
          Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;

        setCooldown(waitTime);
        setMessage(
          `Too many requests. Please wait ${waitTime} seconds before trying again.`,
        );

        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      // Successful request: start normal cooldown
      setCooldown(60);
      setMessage(data.message);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email address"
        required
        className="mb-3 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-[#27374D]"
      />

      <button
        type="submit"
        disabled={loading || cooldown > 0}
        className="w-full rounded-lg bg-[#27374D] px-6 py-3 font-semibold text-white transition hover:bg-[#526D82] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading
          ? "Sending..."
          : cooldown > 0
            ? `Resend available in ${cooldown}s`
            : "Resend Verification Email"}
      </button>

      {message && <p className="mt-3 text-sm text-gray-600">{message}</p>}
    </form>
  );
}
