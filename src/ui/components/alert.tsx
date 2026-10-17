import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/ui/lib/cn";
import { softToneClass, toneBorderClass } from "@/ui/lib/tone";

export type AlertTone = "info" | "success" | "warning" | "danger";

const toneMap = {
  info: { tone: "brand", icon: Info },
  success: { tone: "success", icon: CheckCircle2 },
  warning: { tone: "warning", icon: AlertTriangle },
  danger: { tone: "danger", icon: XCircle },
} as const;

export type AlertProps = {
  tone?: AlertTone;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** Danger alerts use role="alert" (interrupting); others use role="status". */
export function Alert({ tone = "info", title, children, action, className }: AlertProps) {
  const { tone: colorTone, icon: Icon } = toneMap[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-md border-l-4 p-4",
        softToneClass[colorTone],
        toneBorderClass[colorTone],
        className,
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{title}</p>
        {children && <div className="mt-1 text-sm opacity-90">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
