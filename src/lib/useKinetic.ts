import { useLayoutEffect, type RefObject } from "react";
import { prefersReducedMotion } from "./motion";

type Unit = "letter" | "word";

interface KineticOptions {
  /** Contenedor cuyo texto se parte en unidades y se anima. */
  ref: RefObject<HTMLElement | null>;
  /** Letra a letra (nombres) o palabra a palabra (textos largos). */
  unit?: Unit;
  /** Milisegundos entre unidades. */
  stagger?: number;
  /** Milisegundos del desenmascaramiento. */
  duration?: number;
  /** Milisegundos de retardo antes de la primera unidad. */
  delay?: number;
  /** Peso de reposo de la tipografía variable. */
  weight?: number;
  /** Esperar a que el bloque entre en el viewport. */
  onScroll?: boolean;
}

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Tipografía cinética medida en la referencia: cada unidad sale de una
 * máscara (translateY 115% → 0) mientras la tipografía variable morfa sus
 * ejes wdth/wght y vuelve a su peso de reposo. Implementado con la Web
 * Animations API —el mismo mecanismo que usa la referencia— sin dependencias.
 */
export function useKinetic({
  ref,
  unit = "letter",
  stagger = 22,
  duration = 650,
  delay = 80,
  weight = 800,
  onScroll = false,
}: KineticOptions) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const raw = el.textContent ?? "";
    if (!raw.trim()) return;

    // El texto accesible se conserva en el contenedor; las unidades, ocultas
    // a lectores de pantalla, se parten con su máscara.
    el.setAttribute("aria-label", raw.trim());
    el.textContent = "";

    const pieces: HTMLElement[] = [];
    const parts = unit === "letter" ? Array.from(raw) : raw.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(" "));
        continue;
      }
      const mask = document.createElement("span");
      mask.className = "k__mask";
      mask.setAttribute("aria-hidden", "true");
      const piece = document.createElement("span");
      piece.className = "k__char";
      piece.textContent = part;
      mask.appendChild(piece);
      el.appendChild(mask);
      pieces.push(piece);
    }

    if (prefersReducedMotion()) return;

    const run = () => {
      pieces.forEach((piece, i) => {
        const at = delay + i * stagger;
        piece.animate(
          [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
          { duration, delay: at, easing: EASE, fill: "both" },
        );
        piece.animate(
          [
            { fontVariationSettings: '"wdth" 125, "wght" 250' },
            { fontVariationSettings: '"wdth" 72, "wght" 900', offset: 0.45 },
            { fontVariationSettings: `"wdth" 100, "wght" ${weight}` },
          ],
          {
            duration: duration + 100,
            delay: at + 20,
            easing: "ease-in-out",
            fill: "both",
          },
        );
      });
    };

    if (!onScroll) {
      run();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          run();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, unit, stagger, duration, delay, weight, onScroll]);
}
