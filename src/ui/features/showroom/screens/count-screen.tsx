import { Boxes, LogOut } from "lucide-react";
import { BrandMark } from "@/ui/components/app-shell";
import { KioskShell } from "@/ui/components/kiosk-shell";
import { Avatar } from "@/ui/primitives/avatar";
import { CountDemo } from "./count-demo";
import { ScreenFigure, screenAnchor } from "./screen-frame";

export function CountScreen() {
  return (
    <ScreenFigure
      id="conferencia"
      title="Conferência final (contagem)"
      description="Depois que todas as OPs do pedido terminam: conta-se cada item e compara com o pedido. Sem checklist — só contagem, com a diferença na hora."
    >
      <KioskShell
        brand={<BrandMark name="Mão Fort" icon={<Boxes />} />}
        eyebrow="Etapa"
        title="Conferência final"
        aside={
          <>
            <div className="flex items-center gap-2">
              <Avatar name="Ana Souza" size="sm" />
              <span className="text-sm font-semibold">Ana S.</span>
            </div>
            <a
              href={`#${screenAnchor("login")}`}
              aria-label="Sair"
              className="rounded-full p-2 text-fg-inverse-muted hover:text-fg-inverse"
            >
              <LogOut aria-hidden className="size-5" />
            </a>
          </>
        }
      >
        <CountDemo />
      </KioskShell>
    </ScreenFigure>
  );
}
