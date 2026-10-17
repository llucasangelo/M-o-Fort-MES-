import Link from "next/link";
import { LogOut } from "lucide-react";

export type ShellSidebarFooterProps = {
  /** Showroom uses the login demo anchor; the app uses `/login`. */
  href?: string;
};

/** Sidebar footer — mirrors showroom demo until auth ships. */
export function ShellSidebarFooter({ href = "/login" }: ShellSidebarFooterProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 text-sm text-fg-inverse-muted hover:text-fg-inverse"
    >
      <LogOut className="size-5" aria-hidden /> Sair
    </Link>
  );
}
