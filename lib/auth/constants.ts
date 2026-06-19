import type { UserRole } from "@/src/generated/prisma/enums";

export const AUTH_COOKIE = "happytails_token";
export const JWT_EXPIRY = "7d";

export const ROLE_HOME: Record<UserRole, string> = {
  ADMIN: "/admin",
  DOCTOR: "/doctor",
  SALES: "/sales",
  CUSTOMER: "/customer",
};

export const ROLE_PREFIX: Record<UserRole, string> = {
  ADMIN: "/admin",
  DOCTOR: "/doctor",
  SALES: "/sales",
  CUSTOMER: "/customer",
};

export type SessionPayload = {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
};

export const PUBLIC_PATHS = [
  "/",
  "/about",
  "/contact",
  "/shop",
  "/checkout",
  "/appointments/book",
  "/blog",
  "/login",
  "/register",
];

export function isPublicPath(pathname: string): boolean {
  if (pathname.startsWith("/api/auth")) return true;
  if (pathname === "/api/contact") return true;
  if (pathname === "/api/orders") return true;
  if (pathname === "/api/appointments") return true;
  if (pathname.startsWith("/api/appointments/slots")) return true;
  if (pathname.startsWith("/_next")) return true;
  if (pathname.startsWith("/favicon")) return true;
  return PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

export function isProtectedApi(pathname: string): boolean {
  return pathname.startsWith("/api/") && !isPublicPath(pathname);
}

export function requiredRole(pathname: string): UserRole | null {
  if (pathname.startsWith("/admin")) return "ADMIN";
  if (pathname.startsWith("/doctor")) return "DOCTOR";
  if (pathname.startsWith("/sales")) return "SALES";
  if (pathname.startsWith("/customer")) return "CUSTOMER";
  return null;
}
