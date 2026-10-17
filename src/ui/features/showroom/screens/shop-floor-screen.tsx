import { ArrowLeftRight, Boxes, LogOut } from "lucide-react";
import { BrandMark } from "@/ui/components/app-shell";
import { KioskShell } from "@/ui/components/kiosk-shell";
import { Avatar } from "@/ui/primitives/avatar";
import { Button } from "@/ui/primitives/button";
import { ScreenFigure, screenAnchor } from "./screen-frame";
import { SectorDemo } from "./sector-demo";

export function ShopFloorScreen() {
  return (
    <ScreenFigure
      id="operador"
      title="Produção — chão de fábrica (modo operador)"
      description="Fora do layout normal: só a fila do setor, letras grandes e três toques — Iniciar, Finalizar, Concluir verificação."
    >
      <KioskShell
        brand={<BrandMark name="Mão Fort" icon={<Boxes />} />}
        eyebrow="Setor"
        title="Solda"
        aside={
          <>
            <div className="flex items-center gap-2">
              <Avatar name="Carlos Mendes" size="sm" />
              <span className="text-sm font-semibold">Carlos M.</span>
            </div>
            <Button variant="outline" size="sm" iconLeft={<ArrowLeftRight aria-hidden className="size-4" />}>
              Trocar setor
            </Button>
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
        <SectorDemo />
      </KioskShell>
    </ScreenFigure>
  );
}
