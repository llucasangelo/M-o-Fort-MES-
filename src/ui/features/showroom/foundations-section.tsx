import { colorTokenGroups } from "@/ui/theme/tokens";
import { Eyebrow, Heading, Text } from "@/ui/primitives/typography";
import { ShowroomSection, Specimen } from "./showroom-section";

const radii = [
  { name: "sm", className: "rounded-sm" },
  { name: "md", className: "rounded-md" },
  { name: "lg", className: "rounded-lg" },
  { name: "xl", className: "rounded-xl" },
  { name: "full", className: "rounded-full" },
] as const;

export function FoundationsSection() {
  return (
    <ShowroomSection
      id="fundamentos"
      eyebrow="01 · Fundamentos"
      title="Cores, tipografia e forma"
      description="Azul-marinho das estruturas e laranja de segurança da marca. Todas as cores são tokens semânticos com versão clara e escura — nada de hex solto em features."
    >
      {colorTokenGroups.map((group) => (
        <Specimen key={group.id} title={group.label} name={`--${group.tokens[0]} …`}>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {group.tokens.map((token) => (
              <li key={token} className="flex flex-col gap-2">
                <span
                  aria-hidden
                  className="h-14 rounded-md border border-border"
                  style={{ backgroundColor: `var(--${token})` }}
                />
                <code className="text-xs text-fg-muted">{token}</code>
              </li>
            ))}
          </ul>
        </Specimen>
      ))}

      <Specimen title="Tipografia — Montserrat" name="<Heading /> <Text /> <Eyebrow />">
        <div className="flex flex-col gap-4">
          <Heading level={3} size="display">
            Especialistas em produção
          </Heading>
          <Heading level={3} size="xl">
            Ordem de produção OP-2031
          </Heading>
          <Heading level={3} size="lg">
            Longarina nova · 120 un
          </Heading>
          <Heading level={3} size="md">
            Etapa atual: Solda
          </Heading>
          <Text>Texto padrão para descrições, formulários e tabelas.</Text>
          <Text tone="muted">Texto secundário para metadados e ajuda.</Text>
          <Eyebrow>Rótulo de metadado</Eyebrow>
          <p className="text-3xl font-bold tabular-nums">1.234.567</p>
        </div>
      </Specimen>

      <Specimen title="Raios" name="rounded-*">
        <div className="flex flex-wrap gap-6">
          {radii.map((radius) => (
            <div key={radius.name} className="flex flex-col items-center gap-2">
              <span className={`size-16 border-2 border-secondary bg-brand-soft ${radius.className}`} />
              <code className="text-xs text-fg-muted">{radius.name}</code>
            </div>
          ))}
        </div>
      </Specimen>
    </ShowroomSection>
  );
}
