"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("mrkonkor-theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "تغییر به حالت روشن" : "تغییر به حالت تاریک"}
      title={dark ? "حالت روشن" : "حالت تاریک"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-paper-200 bg-paper-50 text-ink-800 transition hover:border-brand-600 hover:text-brand-600 ${
        compact ? "h-9 w-9" : "px-3 py-2 text-xs font-bold"
      } ${className}`}
    >
      {mounted && dark ? (
        <>
          <Sun className="h-4 w-4 text-amber-400" />
          {!compact && <span>حالت روشن</span>}
        </>
      ) : (
        <>
          <Moon className="h-4 w-4" />
          {!compact && <span>حالت تاریک</span>}
        </>
      )}
    </button>
  );
}
