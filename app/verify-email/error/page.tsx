import Link from "next/link";
import ResendVerificationForm from "@/components/verify-email/ResendVerificationForm";

type Props = {
  searchParams: Promise<{
    reason?: string;
  }>;
};

export default async function VerifyEmailErrorPage({ searchParams }: Props) {
  const { reason } = await searchParams;

  const messages: Record<string, string> = {
    expired:
      "Your verification link has expired. Please request a new verification email.",
    invalid: "This verification link is invalid or has already been used.",
    "already-verified":
      "Your email address has already been verified. You can log in to your account.",
    "server-error":
      "Something went wrong while verifying your email. Please try again later.",
  };

  const message =
    messages[reason ?? ""] ??
    "We couldn't verify your email address. Please try again.";

  const canResend = reason === "expired" || reason === "invalid";

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600">
          !
        </div>

        <h1 className="mb-3 text-2xl font-bold text-[#27374D]">
          Verification Failed
        </h1>

        <p className="mb-8 text-gray-600">{message}</p>

        {canResend && <ResendVerificationForm />}

        <Link
          href="/login"
          className="block w-full rounded-lg border border-[#27374D] px-6 py-3 font-semibold text-[#27374D] transition hover:bg-gray-50"
        >
          Back to Login
        </Link>
      </div>
    </main>
  );
}
