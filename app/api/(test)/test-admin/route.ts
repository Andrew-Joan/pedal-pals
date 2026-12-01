import { requireAdmin } from "@/lib/auth-helpers";
import { NextResponse } from "next/server";

export async function GET() {
  const result = await requireAdmin();

  if (!result.authorized) {
    return NextResponse.json(
      { message: result.message },
      { status: result.status },
    );
  }

  return NextResponse.json({
    message: "Welcome, Admin!",
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      role: result.user.role,
    },
  });
}
