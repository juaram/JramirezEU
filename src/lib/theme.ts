import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark" | "system";

const KEY = "jr-theme";
const COLORS: Record<"light" | "dark", string> = { light: "#f2f0ea", dark: "#0b0b0c" };

function readStored(): Theme {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark" || saved === "system") return saved;
  } catch {
    /* almacenamiento no disponible */
  }
  return "system";
}

function resolve(theme: Theme): "light" | "dark" {
  if (theme !== "system") return theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const listeners = new Set<() => void>();
let mode: Theme = readStored();

function paint() {
  const resolved = resolve(mode);
  document.documentElement.setAttribute("data-theme", resolved);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", COLORS[resolved]);
}

function emit() {
  for (const listener of listeners) listener();
}

/** Cambia y recuerda el tema: claro, oscuro o sistema. */
export function setTheme(theme: Theme) {
  mode = theme;
  try {
    window.localStorage.setItem(KEY, theme);
  } catch {
    /* almacenamiento no disponible */
  }
  paint();
  emit();
}

export function getTheme(): Theme {
  return mode;
}

export function useTheme(): [Theme, (theme: Theme) => void] {
  const theme = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getTheme,
    getTheme,
  );
  return [theme, setTheme];
}

// Arranque: pinta el tema guardado y, en modo sistema, sigue al esquema del
// sistema operativo cuando cambie.
paint();
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (mode === "system") {
    paint();
    emit();
  }
});
