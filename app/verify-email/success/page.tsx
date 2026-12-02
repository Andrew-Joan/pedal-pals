import Link from "next/link";

export default function VerifyEmailSuccessPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
          ✓
        </div>

        <h1 className="mb-3 text-2xl font-bold text-[#27374D]">
          Email Verified!
        </h1>

        <p className="mb-8 text-gray-600">
          Your email address has been successfully verified. Your Pedal Pals
          account is now ready to use.
        </p>

        <Link
          href="/login"
          className="block w-full rounded-lg bg-[#27374D] px-6 py-3 font-semibold text-white transition hover:bg-[#526D82]"
        >
          Continue to Login
        </Link>
      </div>
    </main>
  );
}
