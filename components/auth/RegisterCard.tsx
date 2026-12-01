"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus } from "lucide-react";

import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordField } from "@/components/auth/PasswordField";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/shared/Button";
import { routes } from "@/lib/routes";

const linkClass =
  "font-semibold text-brand-amber underline underline-offset-4 hover:text-ink";

export function RegisterCard() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const passwordRegex = /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!passwordRegex.test(password)) {
      setError(
        "Password must contain at least 8 characters, one number, and one symbol.",
      );
      return;
    }

    // Validate password confirmation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Validate terms and conditions
    if (!acceptedTerms) {
      setError("Please accept the Terms and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      // Account was created, but verification email failed
      if (response.status === 502 && data.accountCreated === true) {
        const params = new URLSearchParams({
          status: "failed",
          email,
        });

        router.push(`/verify-email/sent?${params.toString()}`);
        return;
      }

      // Other registration errors
      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      // Registration and email delivery succeeded
      const params = new URLSearchParams({
        status: "success",
        email,
      });

      router.push(`/verify-email/sent?${params.toString()}`);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Create Account"
      frame="register"
      doodle="scribble-1"
      icon={<UserPlus className="h-8 w-8" strokeWidth={1.5} />}
      footer={
        <p>
          Already have an account?{" "}
          <Link href={routes.login} className={linkClass}>
            Login instead
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <FormField
          id="signup-name"
          label="Full Name"
          type="text"
          autoComplete="name"
          placeholder="Your full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <FormField
          id="signup-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <PasswordField
          id="signup-password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a password"
          hint="Minimum 8 characters • include a number & symbol"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <PasswordField
          id="signup-confirm-password"
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Re-enter password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />

        <label className="flex cursor-pointer items-start gap-2 font-sans text-sm text-ink/80">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand-amber"
          />

          <span>
            I agree to the{" "}
            <Link href={routes.terms} className={linkClass}>
              Terms
            </Link>{" "}
            &amp;{" "}
            <Link href={routes.privacy} className={linkClass}>
              Privacy Policy
            </Link>
          </span>
        </label>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="ink"
          size="lg"
          className="w-full rounded-md"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Sign Up"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-ink/80" />
        <span className="font-sans text-xs uppercase tracking-wide">
          or sign up with
        </span>
        <span className="h-px flex-1 bg-ink/80" />
      </div>

      <GoogleButton label="Sign up with Google" />
    </AuthCard>
  );
}
