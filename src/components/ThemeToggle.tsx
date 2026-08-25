"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";

type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "bvct-theme";

function applyTheme(t: Theme) {
  const effective =
    t === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : t;
  document.documentElement.setAttribute("data-theme", effective);
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const saved = (localStorage.getItem(STORAGE_KEY) as Theme | null) || "system";
    setTheme(saved);
  }, []);

  // Live-follow OS changes while in "system" mode.
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  function cycle() {
    if (!theme) return;
    const next: Theme = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    setTheme(next);
    if (next === "system") {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, next);
    }
    applyTheme(next);
  }

  // Placeholder to avoid SSR/CSR mismatch on first paint.
  if (theme === null) {
    return (
      <button className="btn btn-ghost btn-icon" aria-label="Theme" disabled>
        <Monitor size={15} />
      </button>
    );
  }

  const Icon = theme === "system" ? Monitor : theme === "light" ? Sun : Moon;
  const nextLabel =
    theme === "system" ? "Switch to light" : theme === "light" ? "Switch to dark" : "Switch to system";
  const currentLabel =
    theme === "system" ? "Following system" : theme === "light" ? "Light mode" : "Dark mode";

  return (
    <button
      type="button"
      onClick={cycle}
      className="btn btn-ghost btn-icon"
      title={`${currentLabel} · ${nextLabel}`}
      aria-label={nextLabel}
    >
      <Icon size={15} />
    </button>
  );
}
