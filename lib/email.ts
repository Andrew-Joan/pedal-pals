import { resend } from "@/lib/resend";

const APP_URL = process.env.APP_URL!;

export async function sendVerificationEmail(email: string, token: string) {
  const verificationUrl = `${APP_URL}/api/verify-email?token=${encodeURIComponent(token)}`;

  const { data, error } = await resend.emails.send({
    from: "Pedal Pals <onboarding@resend.dev>",
    to: [email],
    subject: "Verify your Pedal Pals account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h1>Welcome to Pedal Pals!</h1>

        <p>Thanks for creating an account.</p>

        <p>Please verify your email address by clicking the button below:</p>

        <a
          href="${verificationUrl}"
          style="
            display: inline-block;
            padding: 12px 24px;
            background-color: #27374D;
            color: white;
            text-decoration: none;
            border-radius: 6px;
          "
        >
          Verify My Email
        </a>

        <p>This link will expire in 30 minutes.</p>

        <p>If you didn't create this account, you can ignore this email.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
