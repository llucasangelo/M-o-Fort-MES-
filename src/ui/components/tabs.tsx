"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type TabListItem = {
  id: string;
  label: ReactNode;
  /** Optional count badge, e.g. number of OPs in that state. */
  count?: number;
};

export type TabItem = TabListItem & {
  content: ReactNode;
};

export type TabListProps = {
  items: readonly TabListItem[];
  label: string;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
  tabIdPrefix?: string;
  getTabControlsId?: (tabId: string) => string | undefined;
};

/** WAI-ARIA tablist with roving focus (arrow keys, Home, End). */
export function TabList({
  items,
  label,
  activeTab,
  onTabChange,
  className,
  tabIdPrefix,
  getTabControlsId,
}: TabListProps) {
  const baseId = useId();
  const prefix = tabIdPrefix ?? baseId;
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());

  function focusAt(index: number) {
    const item = items[(index + items.length) % items.length];
    if (!item) return;
    onTabChange(item.id);
    tabRefs.current.get(item.id)?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keyMap: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: items.length - 1,
    };
    const next = keyMap[event.key];
    if (next === undefined) return;
    event.preventDefault();
    focusAt(next);
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("flex gap-1 overflow-x-auto border-b border-border", className)}
    >
      {items.map((item, index) => {
        const selected = item.id === activeTab;
        const controlsId = getTabControlsId?.(item.id);
        return (
          <button
            key={item.id}
            ref={(node) => {
              if (node) tabRefs.current.set(item.id, node);
              else tabRefs.current.delete(item.id);
            }}
            type="button"
            role="tab"
            id={`${prefix}-tab-${item.id}`}
            aria-selected={selected}
            aria-controls={controlsId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onTabChange(item.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
              selected ? "border-primary text-fg" : "border-transparent text-fg-muted hover:text-fg",
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] text-fg-muted tabular-nums">
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export type TabsProps = {
  items: readonly TabItem[];
  label: string;
  defaultTab?: string;
  className?: string;
  onTabChange?: (tabId: string) => void;
};

/** WAI-ARIA tabs with roving focus (arrow keys, Home, End). */
export function Tabs({ items, label, defaultTab, className, onTabChange }: TabsProps) {
  const baseId = useId();
  const [active, setActive] = useState<string>(
    () => defaultTab ?? items[0]?.id ?? "",
  );

  function selectTab(tabId: string) {
    setActive(tabId);
    onTabChange?.(tabId);
  }

  return (
    <div className={className}>
      <TabList
        items={items}
        label={label}
        activeTab={active}
        onTabChange={selectTab}
        tabIdPrefix={baseId}
        getTabControlsId={(tabId) => `${baseId}-panel-${tabId}`}
      />
      {items.map((item) => {
        if (item.id !== active) {
          return null;
        }
        return (
          <div
            key={item.id}
            role="tabpanel"
            id={`${baseId}-panel-${item.id}`}
            aria-labelledby={`${baseId}-tab-${item.id}`}
            tabIndex={0}
            className="pt-4 focus-visible:outline-none"
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
