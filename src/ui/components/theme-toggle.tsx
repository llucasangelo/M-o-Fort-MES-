"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "@/ui/primitives/icon-button";
import { THEME_STORAGE_KEY, isTheme } from "@/ui/theme/theme-script";
import type { Theme } from "@/ui/theme/tokens";

export type ThemeToggleProps = {
  labels?: { toDark: string; toLight: string };
  variant?: "ghost" | "outline" | "inverse";
};

function readTheme(): Theme {
  const current = document.documentElement.dataset.theme;
  return isTheme(current) ? current : "light";
}

export function ThemeToggle({
  labels = { toDark: "Ativar tema escuro", toLight: "Ativar tema claro" },
  variant = "outline",
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => setTheme(readTheme()), []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage may be blocked (private mode); the theme still applies for this view.
    }
    setTheme(next);
  }

  return (
    <IconButton
      variant={variant}
      label={theme === "dark" ? labels.toLight : labels.toDark}
      icon={theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
      onClick={toggle}
    />
  );
}
