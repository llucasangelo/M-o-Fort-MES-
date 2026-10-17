import { Bell, Download, MoreVertical, Plus, Settings, Trash2 } from "lucide-react";
import { tones } from "@/ui/theme/tokens";
import { Avatar } from "@/ui/primitives/avatar";
import { Badge } from "@/ui/primitives/badge";
import { Button, buttonSizes, buttonVariants } from "@/ui/primitives/button";
import { IconButton } from "@/ui/primitives/icon-button";
import { ShowroomSection, Specimen } from "./showroom-section";

const variantLabel = {
  primary: "Primário",
  secondary: "Secundário",
  outline: "Contorno",
  ghost: "Fantasma",
  danger: "Perigo",
} as const;

const toneLabel = {
  neutral: "Neutro",
  brand: "Marca",
  accent: "Destaque",
  success: "Sucesso",
  warning: "Atenção",
  danger: "Erro",
} as const;

export function ActionsSection() {
  return (
    <ShowroomSection
      id="acoes"
      eyebrow="02 · Ações"
      title="Botões, badges e avatares"
      description="Primário em laranja com texto escuro (contraste 6,3:1). Tamanho lg tem 48 px para uso com luvas no chão de fábrica."
    >
      <Specimen title="Variantes" name="<Button variant />">
        <div className="flex flex-wrap items-center gap-3">
          {buttonVariants.map((variant) => (
            <Button key={variant} variant={variant}>
              {variantLabel[variant]}
            </Button>
          ))}
        </div>
      </Specimen>

      <Specimen title="Tamanhos, ícones e estados" name="<Button size iconLeft loading />">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {buttonSizes.map((size) => (
              <Button key={size} size={size} iconLeft={<Plus className="size-4" />}>
                Nova OP ({size})
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" iconRight={<Download className="size-4" />}>
              Exportar
            </Button>
            <Button loading>Salvando</Button>
            <Button disabled>Desabilitado</Button>
            <Button variant="danger" iconLeft={<Trash2 className="size-4" />}>
              Cancelar pedido
            </Button>
          </div>
        </div>
      </Specimen>

      <Specimen title="Botões de ícone" name="<IconButton label />">
        <div className="flex flex-wrap items-center gap-2">
          <IconButton label="Notificações" icon={<Bell className="size-5" />} />
          <IconButton label="Configurações" icon={<Settings className="size-5" />} variant="outline" />
          <IconButton label="Mais ações" icon={<MoreVertical className="size-5" />} size="sm" />
        </div>
      </Specimen>

      <Specimen title="Badges" name="<Badge tone variant dot />">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {tones.map((tone) => (
              <Badge key={tone} tone={tone} dot>
                {toneLabel[tone]}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {tones.map((tone) => (
              <Badge key={tone} tone={tone} variant="solid">
                {toneLabel[tone]}
              </Badge>
            ))}
          </div>
        </div>
      </Specimen>

      <Specimen title="Avatares" name="<Avatar name />">
        <div className="flex items-center gap-3">
          <Avatar name="Ana Souza" size="sm" />
          <Avatar name="Carlos Mendes" />
          <Avatar name="Lucas" size="lg" />
        </div>
      </Specimen>
    </ShowroomSection>
  );
}
