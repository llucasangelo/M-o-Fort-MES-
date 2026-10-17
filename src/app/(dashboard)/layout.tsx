import type { ReactNode } from "react";
import { DashboardShell } from "@/ui/features/shell";

/** Shared shell for manager and admin routes (not login or floor kiosk). */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
