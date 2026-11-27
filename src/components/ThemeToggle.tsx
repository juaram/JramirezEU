import { useEffect, useRef, useState } from "react";
import { type Theme, useTheme } from "../lib/theme";

const OPTIONS: { value: Theme; label: string; icon: string }[] = [
  { value: "light", label: "Claro", icon: "☀" },
  { value: "dark", label: "Oscuro", icon: "☾" },
  // { value: "system", label: "Sistema", icon: "◐" },
];

/**
 * Selector de tema: claro, oscuro o el del sistema.
 *
 * En reposo solo se ve el icono del modo activo. Con ratón, pasar por encima
 * despliega las tres opciones y el clic elige directamente. En pantallas
 * táctiles no hay hover: el primer toque despliega y el siguiente elige, que
 * es justo lo que faltaba para poder cambiar de modo en el móvil.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pointer = useRef("mouse");

  // Cerrar al tocar fuera: en táctil no hay salida del hover que lo recoja.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const choose = (value: Theme) => {
    if (pointer.current !== "mouse" && !open) {
      setOpen(true);
      return;
    }
    setTheme(value);
    setOpen(false);
  };

  return (
    <div
      className={`theme${open ? " is-open" : ""}`}
      role="radiogroup"
      aria-label="Tema de color"
      ref={box}
      onPointerDown={(event) => {
        pointer.current = event.pointerType || "mouse";
      }}
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={theme === option.value}
          className={`theme__option${theme === option.value ? " is-active" : ""}`}
          onClick={() => choose(option.value)}
        >
          <span className="theme__icon" aria-hidden="true">
            {option.icon}
          </span>
          <span className="theme__label">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
