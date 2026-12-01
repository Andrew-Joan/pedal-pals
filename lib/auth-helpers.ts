import { auth } from "@/lib/auth";
import type { UserRole } from "@/types/role";

export async function requireAuth() {
  const session = await auth();

  if (!session?.user) {
    return {
      authorized: false as const,
      status: 401 as const,
      message: "Unauthorized",
    };
  }

  return {
    authorized: true as const,
    user: session.user,
  };
}

export async function requireRole(role: UserRole) {
  const result = await requireAuth();

  if (!result.authorized) {
    return result;
  }

  if (result.user.role !== role) {
    return {
      authorized: false as const,
      status: 403 as const,
      message: "Forbidden",
    };
  }

  return result;
}

export async function requireAdmin() {
  return requireRole("ADMIN");
}

export async function requireCustomer() {
  return requireRole("CUSTOMER");
}
