import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

/**
 * Get the current session user or redirect to login
 */
export async function requireAuth(): Promise<SessionUser> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login");
  }
  return session.user as SessionUser;
}

/**
 * Require the user to have one of the specified roles
 */
export async function requireRole(roles: Role[]): Promise<SessionUser> {
  const user = await requireAuth();
  if (!roles.includes(user.role)) {
    redirect("/");
  }
  return user;
}

/**
 * Check if user has a specific role (for API routes)
 */
export async function checkRole(roles: Role[]): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  const user = session.user as SessionUser;
  if (!roles.includes(user.role)) return null;
  return user;
}
