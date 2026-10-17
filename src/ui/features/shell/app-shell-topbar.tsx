import { Bell, Search } from "lucide-react";
import { Avatar } from "@/ui/primitives/avatar";
import { IconButton } from "@/ui/primitives/icon-button";
import { Input } from "@/ui/primitives/input";

/** Top bar — same layout as the showroom demo screens (`ScreenFrame`). */
export function AppShellTopbar() {
  return (
    <>
      <div className="relative w-full max-w-sm">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
        />
        <Input
          aria-label="Buscar pedidos, OPs e produtos"
          placeholder="Buscar pedidos, OPs, produtos…"
          className="rounded-full pl-9"
        />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <IconButton label="Notificações" icon={<Bell className="size-5" />} />
        <Avatar name="Lucas Angelo" size="sm" />
      </div>
    </>
  );
}
