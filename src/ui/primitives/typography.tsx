import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

type HeadingLevel = 1 | 2 | 3 | 4;

const headingSize = {
  display: "text-3xl md:text-4xl font-extrabold uppercase tracking-tight",
  xl: "text-2xl font-bold tracking-tight",
  lg: "text-lg font-bold",
  md: "text-base font-semibold",
} as const;

export type HeadingProps = {
  level?: HeadingLevel;
  size?: keyof typeof headingSize;
  children: ReactNode;
  className?: string;
  id?: string;
};

export function Heading({ level = 2, size = "xl", children, className, id }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={cn("text-fg", headingSize[size], className)}>
      {children}
    </Tag>
  );
}

const textTone = {
  default: "text-fg",
  muted: "text-fg-muted",
  subtle: "text-fg-subtle",
} as const;

export type TextProps = {
  children: ReactNode;
  tone?: keyof typeof textTone;
  size?: "xs" | "sm" | "md";
  as?: "p" | "span" | "div";
  className?: string;
};

const textSize = { xs: "text-xs", sm: "text-sm", md: "text-base" } as const;

export function Text({ children, tone = "default", size = "sm", as: Tag = "p", className }: TextProps) {
  return <Tag className={cn(textTone[tone], textSize[size], className)}>{children}</Tag>;
}

/** Small uppercase label above values, e.g. "PRODUTO", "OP" (manufacturing ref). */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn("block text-[11px] font-semibold tracking-[0.12em] text-fg-subtle uppercase", className)}
    >
      {children}
    </span>
  );
}
