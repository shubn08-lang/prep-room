"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

type Props = {
  compact?: boolean;
  onDark?: boolean;
};

export default function ThemeToggle({ compact = false, onDark = false }: Props) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage can be blocked; the theme still changes for this visit
    }
  }

  const look = onDark
    ? "border-white/30 text-white/80 hover:text-white"
    : "border-line text-muted hover:text-ink";

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={
        "flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition-colors " +
        look
      }
    >
      <Icon name={dark ? "sun" : "moon"} className="h-4 w-4" />
      {!compact && (dark ? "Light mode" : "Dark mode")}
    </button>
  );
}