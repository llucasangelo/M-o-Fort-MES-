import { Boxes } from "lucide-react";
import { BrandMark } from "@/ui/components/app-shell";
import { ThemeToggle } from "@/ui/components/theme-toggle";
import { ActionsSection } from "./actions-section";
import { DataSection } from "./data-section";
import { FeedbackSection } from "./feedback-section";
import { FormsSection } from "./forms-section";
import { FoundationsSection } from "./foundations-section";
import { ManufacturingSection } from "./manufacturing-section";
import { ScreensSection } from "./screens-section";

export const showroomSections = [
  { id: "fundamentos", label: "Fundamentos" },
  { id: "acoes", label: "Ações" },
  { id: "formularios", label: "Formulários" },
  { id: "feedback", label: "Feedback" },
  { id: "dados", label: "Dados" },
  { id: "manufatura", label: "Manufatura" },
  { id: "telas", label: "Telas" },
] as const;

/** Living catalogue of src/ui — every primitive, component and feature in one page. */
export function ShowroomPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-40 bg-surface-inverse">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
          <BrandMark name="Mão Fort" tagline="UI Kit · Showroom" icon={<Boxes />} />
          <ThemeToggle variant="inverse" />
        </div>
        <div className="h-1 bg-primary" aria-hidden />
      </header>

      <div className="bg-surface-inverse pb-14 text-fg-inverse">
        <div className="mx-auto max-w-7xl px-4 pt-10 md:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Biblioteca de interface
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight uppercase md:text-5xl">
            Componentes para o chão de fábrica
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-fg-inverse-muted md:text-base">
            Primitivos, componentes compostos e features de manufatura de <code>src/ui</code>. Tokens com tema
            claro e escuro, alvos de toque grandes e textos em PT-BR passados por props.
          </p>
        </div>
      </div>

      <main>
        <div className="mx-auto flex max-w-7xl gap-10 px-4 pt-10 md:px-8">
          <nav aria-label="Seções do showroom" className="sticky top-24 hidden h-fit w-44 shrink-0 lg:block">
            <ul className="flex flex-col gap-1 border-l border-border">
              {showroomSections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm font-medium text-fg-muted hover:border-primary hover:text-fg"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="min-w-0 flex-1">
            <FoundationsSection />
            <ActionsSection />
            <FormsSection />
            <FeedbackSection />
            <DataSection />
            <ManufacturingSection />
          </div>
        </div>
        {/* Screens get the full width so each frame looks like a real desktop app. */}
        <div className="mx-auto max-w-[1600px] px-4 pt-12 pb-16 md:px-8">
          <ScreensSection />
        </div>
      </main>
    </div>
  );
}
