"use client";

import { Moon, Sun } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import type { Theme } from "@/lib/preferences";

export function ThemeToggle() {
  const { theme, setTheme, isSystemTheme, t } = usePreferences();

  const options: Array<{
    value: Theme;
    label: string;
    Icon: typeof Sun;
  }> = [
    { value: "light", label: t.common.light, Icon: Sun },
    { value: "dark", label: t.common.dark, Icon: Moon },
  ];

  return (
    <div
      role="group"
      aria-label={t.common.theme}
      title={isSystemTheme ? t.common.systemTheme : t.common.toggleTheme}
      className="theme-switch"
    >
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          aria-pressed={theme === value}
          aria-label={`${t.common.theme}: ${label}`}
          title={label}
          data-theme-option={value}
          className="theme-option w-9 sm:w-auto"
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
