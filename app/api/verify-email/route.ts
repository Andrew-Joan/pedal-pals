import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawToken = searchParams.get("token");

    // 1. Check whether a token was provided
    if (!rawToken) {
      return NextResponse.redirect(
        new URL("/verify-email/error?reason=invalid", request.url),
      );
    }

    // 2. Hash the token to compare it with the database
    const hashedToken = createHash("sha256").update(rawToken).digest("hex");

    // 3. Find the verification token
    const verificationToken = await prisma.verificationToken.findFirst({
      where: { token: hashedToken },
    });

    if (!verificationToken) {
      return NextResponse.redirect(
        new URL("/verify-email/error?reason=invalid", request.url),
      );
    }

    // 4. Check expiration
    if (verificationToken.expires < new Date()) {
      await prisma.verificationToken.deleteMany({
        where: {
          identifier: verificationToken.identifier,
          token: hashedToken,
        },
      });

      return NextResponse.redirect(
        new URL("/verify-email/error?reason=expired", request.url),
      );
    }

    // 5. Verify the user and consume the token
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { email: verificationToken.identifier },
      });

      if (!user) {
        return "invalid";
      }

      if (user.emailVerified) {
        await tx.verificationToken.deleteMany({
          where: {
            identifier: verificationToken.identifier,
            token: hashedToken,
          },
        });

        return "already-verified";
      }

      const updatedUser = await tx.user.updateMany({
        where: {
          email: verificationToken.identifier,
          emailVerified: null,
        },
        data: {
          emailVerified: new Date(),
        },
      });

      if (updatedUser.count !== 1) {
        return "already-verified";
      }

      // Delete the token so it cannot be reused
      await tx.verificationToken.deleteMany({
        where: {
          identifier: verificationToken.identifier,
          token: hashedToken,
        },
      });

      return "success";
    });

    // 6. Redirect according to the result
    if (result === "success") {
      return NextResponse.redirect(
        new URL("/verify-email/success", request.url),
      );
    }

    if (result === "already-verified") {
      return NextResponse.redirect(
        new URL("/verify-email/error?reason=already-verified", request.url),
      );
    }

    return NextResponse.redirect(
      new URL("/verify-email/error?reason=invalid", request.url),
    );
  } catch (error) {
    console.error("Email verification error:", error);

    return NextResponse.redirect(
      new URL("/verify-email/error?reason=server-error", request.url),
    );
  }
}
