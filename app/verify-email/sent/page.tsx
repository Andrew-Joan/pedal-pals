"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ResendVerificationForm from "@/components/verify-email/ResendVerificationForm";

export default function VerificationSentPage() {
  const searchParams = useSearchParams();

  const status = searchParams.get("status");
  const email = searchParams.get("email") ?? "";

  const emailSent = status === "success";

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border p-8 text-center bg-white">
        {emailSent ? (
          <>
            <h1 className="mb-3 text-2xl font-bold">Check Your Email</h1>

            <p className="mb-4">We&apos;ve sent a verification link to:</p>

            <p className="mb-4 font-semibold">{email}</p>

            <p className="mb-6 text-sm">
              Please check your inbox and click the verification link to
              activate your account.
            </p>
          </>
        ) : (
          <>
            <h1 className="mb-3 text-2xl font-bold">Account Created!</h1>

            <p className="mb-4">
              Your account was created, but we couldn&apos;t send the
              verification email.
            </p>

            <p className="mb-6 text-sm">
              You can request another verification email below.
            </p>
          </>
        )}

        <ResendVerificationForm initialEmail={email} />

        <div className="mt-6">
          <Link href="/login" className="text-sm underline">
            Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}
