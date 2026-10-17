import type { MouseEvent } from "react";
import { buildEgestorVendaSearchUrl } from "@/domain/integrations/egestor/web-app-url";
import { cn } from "@/ui/lib/cn";
import type { ButtonSize, ButtonVariant } from "@/ui/primitives/button";

const variantClass: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-fg hover:bg-primary-hover",
  secondary: "bg-secondary text-secondary-fg hover:bg-secondary-hover",
  outline: "border border-border-strong bg-surface text-fg hover:bg-surface-muted",
  ghost: "bg-transparent text-fg hover:bg-surface-muted",
  danger: "bg-danger text-white hover:opacity-90",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
  xl: "h-16 px-8 text-xl gap-3",
};

export type EgestorVendaLinkProps = {
  codigo: string;
  webAppBaseUrl: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export function EgestorVendaLink({
  codigo,
  webAppBaseUrl,
  variant = "outline",
  size = "sm",
  className,
  onClick,
}: EgestorVendaLinkProps) {
  const href = buildEgestorVendaSearchUrl(webAppBaseUrl, codigo);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md font-semibold tracking-wide whitespace-nowrap transition-colors",
        variantClass[variant],
        sizeClass[size],
        className,
      )}
    >
      Ver no eGestor
    </a>
  );
}
