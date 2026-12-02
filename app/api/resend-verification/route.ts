import { NextResponse } from "next/server";
import { randomBytes, createHash, createHmac } from "crypto";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";

import {
  resendEmailCooldown,
  resendEmailHourly,
  resendIpHourly,
} from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    // 1. Validate email
    if (typeof email !== "string" || !email.trim()) {
      return NextResponse.json(
        { message: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { message: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    // 2. Hash identifiers before using them as Redis keys
    const secret = process.env.AUTH_SECRET;

    if (!secret) {
      throw new Error("AUTH_SECRET is not configured.");
    }

    const hashIdentifier = (value: string) =>
      createHmac("sha256", secret).update(value).digest("hex");

    const emailKey = hashIdentifier(normalizedEmail);

    // 3. Check email-based rate limits
    const cooldownResult = await resendEmailCooldown.limit(emailKey);
    const hourlyEmailResult = await resendEmailHourly.limit(emailKey);

    // 4. Identify the client IP
    const forwardedFor = request.headers.get("x-forwarded-for");

    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      null;

    // 5. Check IP-based rate limit
    let ipResult = null;

    if (clientIp) {
      ipResult = await resendIpHourly.limit(hashIdentifier(clientIp));
    }

    // console.log(cooldownResult);
    // console.log(hourlyEmailResult);
    // console.log(ipResult);

    // 6. Reject requests exceeding any limit
    const failedResults = [
      cooldownResult,
      hourlyEmailResult,
      ...(ipResult ? [ipResult] : []),
    ].filter((result) => !result.success);

    if (failedResults.length > 0) {
      const retryAfter = Math.max(
        1,
        Math.ceil(
          (Math.max(...failedResults.map((result) => result.reset)) -
            Date.now()) /
            1000,
        ),
      );

      return NextResponse.json(
        {
          message: "Too many verification requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
          },
        },
      );
    }

    // 7. Find the user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    const genericResponse = NextResponse.json({
      message:
        "If an unverified account exists with this email, a new verification link will be sent.",
    });

    if (!user || user.emailVerified) {
      return genericResponse;
    }

    // 8. Generate a new secure token
    const rawToken = randomBytes(32).toString("hex");

    const hashedToken = createHash("sha256").update(rawToken).digest("hex");

    // 9. Replace previous verification tokens
    await prisma.$transaction(async (tx) => {
      await tx.verificationToken.deleteMany({
        where: {
          identifier: normalizedEmail,
        },
      });

      await tx.verificationToken.create({
        data: {
          identifier: normalizedEmail,
          token: hashedToken,
          expires: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
    });

    // 10. Send verification email
    try {
      await sendVerificationEmail(normalizedEmail, rawToken);
    } catch (emailError) {
      console.error("Resend verification email error:", emailError);

      // Remove the token because its email was not sent
      await prisma.verificationToken.deleteMany({
        where: {
          identifier: normalizedEmail,
          token: hashedToken,
        },
      });

      return NextResponse.json(
        {
          message:
            "We couldn't send your verification email right now. Please try again later.",
        },
        { status: 502 },
      );
    }

    return genericResponse;
  } catch (error) {
    console.error("Resend verification API error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again later." },
      { status: 500 },
    );
  }
}
