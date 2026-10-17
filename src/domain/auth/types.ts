export const userRoles = ["admin", "manager", "sector_terminal", "viewer"] as const;
export type UserRole = (typeof userRoles)[number];

export type AuthUser = {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: UserRole;
  sectorId: string | null;
  active: boolean;
};

export type AccessTokenClaims = {
  userId: string;
  organizationId: string;
  sessionId: string;
  role: UserRole;
  sectorId: string | null;
};
