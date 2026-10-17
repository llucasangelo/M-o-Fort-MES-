import { useId, type ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon?: ReactNode;
  /** Short hint under the label (shown in flow groups), e.g. "Chão de fábrica". */
  description?: string;
  active?: boolean;
  /** Small count, e.g. OPs waiting. */
  badge?: number;
};

export type NavGroup = {
  id: string;
  /** Small uppercase heading; omit for the top group. */
  label?: string;
  /**
   * list: plain links with icons.
   * flow: ordered steps joined by a line — for screens that follow each other (pedido → produção → expedição).
   */
  variant?: "list" | "flow";
  items: readonly NavItem[];
};

export type SidebarNavProps = {
  groups: readonly NavGroup[];
  label: string;
};

function Badge({ value }: { value: number }) {
  return (
    <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-fg tabular-nums">
      {value}
    </span>
  );
}

const linkState = (active: boolean | undefined) =>
  active
    ? "bg-surface-inverse-muted text-fg-inverse"
    : "text-fg-inverse-muted hover:bg-surface-inverse-muted/60 hover:text-fg-inverse";

function ListItems({ items, labelledBy }: { items: readonly NavItem[]; labelledBy?: string }) {
  return (
    <ul aria-labelledby={labelledBy} className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors [&_svg]:size-5",
              linkState(item.active),
            )}
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
            {item.badge !== undefined && <Badge value={item.badge} />}
          </a>
        </li>
      ))}
    </ul>
  );
}

function FlowItems({ items, labelledBy }: { items: readonly NavItem[]; labelledBy?: string }) {
  return (
    <ol aria-labelledby={labelledBy} className="flex flex-col">
      {items.map((item, index) => (
        <li key={item.id} className="relative py-0.5">
          {index < items.length - 1 && (
            <span aria-hidden className="absolute top-1/2 left-[27px] h-full w-0.5 bg-fg-inverse-muted/50" />
          )}
          <a
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-md px-3 py-2 transition-colors",
              linkState(item.active),
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                item.active
                  ? "border-primary bg-primary text-primary-fg"
                  : "border-fg-inverse-muted/50 bg-surface-inverse text-fg-inverse-muted",
              )}
            >
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{item.label}</span>
              {item.description && (
                <span className="block truncate text-[11px] text-fg-inverse-muted">{item.description}</span>
              )}
            </span>
            {item.badge !== undefined && <Badge value={item.badge} />}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Vertical navigation for the dark (inverse) sidebar, in groups. Active state comes from the layout. */
export function SidebarNav({ groups, label }: SidebarNavProps) {
  const baseId = useId();
  return (
    <nav aria-label={label} className="flex flex-col gap-6">
      {groups.map((group) => {
        const headingId = group.label ? `${baseId}-${group.id}` : undefined;
        return (
          <div key={group.id}>
            {group.label && (
              <p
                id={headingId}
                className="mb-2 px-3 text-[11px] font-semibold tracking-[0.14em] text-fg-inverse-muted uppercase"
              >
                {group.label}
              </p>
            )}
            {group.variant === "flow" ? (
              <FlowItems items={group.items} labelledBy={headingId} />
            ) : (
              <ListItems items={group.items} labelledBy={headingId} />
            )}
          </div>
        );
      })}
    </nav>
  );
}
