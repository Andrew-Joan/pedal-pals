"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { User, AlertCircle } from "lucide-react";
import { signIn } from "next-auth/react";

import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordField } from "@/components/auth/PasswordField";
import { FormField } from "@/components/shared/FormField";
import { Button } from "@/components/shared/Button";
import { routes } from "@/lib/routes";

export function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const oauthError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const accountNotLinked = oauthError === "OAuthAccountNotLinked";

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.code === "email-not-verified") {
          setError(
            "Please verify your email address before logging in. Check your inbox for the verification link.",
          );
        } else {
          setError("Invalid email or password. Please try again.");
        }

        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Login"
      frame="login"
      doodle="star-1"
      icon={<User className="h-8 w-8" strokeWidth={1.5} />}
      footer={
        <p>
          New to Pedal Pals?{" "}
          <Link
            href={routes.register}
            className="font-semibold text-brand-amber underline underline-offset-4 hover:text-ink"
          >
            Create an account
          </Link>{" "}
          to track orders and more.
        </p>
      }
    >
      {accountNotLinked && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-3 rounded-md border border-amber-400/50 bg-amber-50 p-3 text-sm text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-semibold">This email is already registered</p>
            <p className="mt-1">
              An account with this email already exists. Please log in using
              your email and password instead.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-3 rounded-md border border-red-400/50 bg-red-50 p-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleLogin}>
        <FormField
          id="login-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <div className="flex items-center justify-between gap-4">
          <label className="flex cursor-pointer items-center gap-2 font-sans text-sm text-ink/80">
            <input type="checkbox" className="h-4 w-4 accent-brand-amber" />
            Remember me
          </label>

          <button
            type="button"
            className="cursor-pointer font-sans text-sm font-semibold text-brand-amber underline underline-offset-4 hover:text-ink"
          >
            Forgot password?
          </button>
        </div>

        <Button
          type="submit"
          variant="ink"
          size="lg"
          className="w-full rounded-md"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-ink/80" />
        <span className="font-sans text-xs uppercase tracking-wide">
          or continue with
        </span>
        <span className="h-px flex-1 bg-ink/80" />
      </div>

      <GoogleButton />
    </AuthCard>
  );
}
