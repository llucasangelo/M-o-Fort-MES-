import type { UserRole } from "@/domain/auth";

export function postLoginRedirectPath(role: UserRole, nextPath: string | null): string {
  if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") && nextPath !== "/login") {
    return nextPath;
  }
  if (role === "sector_terminal") {
    return "/production";
  }
  return "/";
}
