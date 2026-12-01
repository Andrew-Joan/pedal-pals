import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { randomBytes, createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { name, email, password } = body;

    // 1. Validate input
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();

    if (normalizedName.length > 100) {
      return NextResponse.json(
        { message: "Name is too long." },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    // 2. Validate password
    const passwordRegex = /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!passwordRegex.test(password)) {
      return NextResponse.json(
        {
          message:
            "Password must contain at least 8 characters, one number, and one symbol.",
        },
        { status: 400 },
      );
    }

    // 3. Check existing account
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "This email is already registered." },
        { status: 409 },
      );
    }

    // 4. Hash the password
    const passwordHash = await hash(password, 12);

    // 5. Generate a secure verification token
    const rawToken = randomBytes(32).toString("hex");

    // Store only the hash, never the original token
    const hashedToken = createHash("sha256").update(rawToken).digest("hex");

    // 6. Save user and token in one database transaction
    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          name: normalizedName,
          email: normalizedEmail,
          passwordHash,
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

    // 7. Send verification email
    try {
      await sendVerificationEmail(normalizedEmail, rawToken);
    } catch (emailError) {
      console.error("Verification email error:", emailError);

      // Remove the token because email delivery failed
      await prisma.verificationToken.deleteMany({
        where: {
          identifier: normalizedEmail,
          token: hashedToken,
        },
      });

      return NextResponse.json(
        {
          message:
            "Your account was created, but we couldn't send the verification email. Please try requesting another verification email.",
          accountCreated: true,
        },
        { status: 502 },
      );
    }

    // 8. Return success
    return NextResponse.json(
      {
        message:
          "Registration successful! Please check your email to verify your account.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      { message: "Something went wrong during registration." },
      { status: 500 },
    );
  }
}
