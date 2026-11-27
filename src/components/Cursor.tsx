import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";

/** El aro se dibuja en un lienzo de 44 unidades y el CSS lo escala al tamaño
 *  que pida `.cursor__ring`; estos números solo son el respaldo por si el
 *  SVG no estuviera. El tamaño del punto y el del aro salen siempre del
 *  CSS, para que la hoja de estilos siga siendo la única fuente de verdad. */
const VIEW = 44;
const RADIUS = 21;
const STROKE = 2;
const DOT = 6;

/**
 * Puntero dibujado por la web: un punto de color que va pegado al ratón y un
 * círculo punteado que lo sigue de cerca —se queda atrás mientras el ratón
 * corre y lo alcanza en cuanto se para— y contra cuyo borde crece el punto al
 * pulsar («flash»). El tamaño se anima en píxeles, no con `scale`: escalar un
 * punto diminuto dejaba el borde del flash emborronado. El flash llega hasta el
 * borde **interior** del aro menos el grosor de su trazo, así que el punto se
 * queda a un pelo de los puntos del perímetro, sin pisarlos ni sobrepasarlos.
 *
 * Solo con ratón (en táctil no hay nada que dibujar) y nunca con movimiento
 * reducido: el retraso del círculo es justo el movimiento que esa preferencia
 * pide evitar, así que ahí se queda el puntero del sistema.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rootEl = root.current;
    const ringEl = ring.current;
    const dotEl = dot.current;
    if (!rootEl || !ringEl || !dotEl) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (prefersReducedMotion()) return;

    const html = document.documentElement;
    html.classList.add("has-cursor");

    const circle = ringEl.querySelector("circle");
    // Tamaño del punto en reposo, tal como lo pone el CSS.
    const reposo = Math.round((dotEl.getBoundingClientRect().width || DOT) * 100) / 100;
    // Hasta dónde puede crecer: el borde interior del aro —el aro se escala de
    // las 44 unidades del lienzo a lo que mida en pantalla— menos medio trazo
    // de aire, para que el punto se pare justo antes de los puntos que dibujan
    // el perímetro en vez de pisarlos.
    const medidaDelFlash = () => {
      const stroke = parseFloat(circle ? getComputedStyle(circle).strokeWidth : "") || STROKE;
      const radius = Number(circle?.getAttribute("r") ?? RADIUS);
      const scale = (ringEl.getBoundingClientRect().width || VIEW) / VIEW;
      return Math.max(reposo, (2 * radius - 2 * stroke) * scale);
    };

    gsap.set([ringEl, dotEl], { xPercent: -50, yPercent: -50 });
    // El punto va pegado al ratón (un pelo de suavizado); el círculo se toma
    // su tiempo y, cuando el ratón se para, cae exactamente encima.
    const dotX = gsap.quickTo(dotEl, "x", { duration: 0.14, ease: "power3.out" });
    const dotY = gsap.quickTo(dotEl, "y", { duration: 0.14, ease: "power3.out" });
    const ringX = gsap.quickTo(ringEl, "x", { duration: 0.6, ease: "power3.out" });
    const ringY = gsap.quickTo(ringEl, "y", { duration: 0.6, ease: "power3.out" });

    let inside = false;

    const move = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      if (!inside) {
        // Al entrar aparece ya en su sitio: sin viaje desde la esquina.
        inside = true;
        gsap.set([ringEl, dotEl], { x: event.clientX, y: event.clientY });
        gsap.to(rootEl, { autoAlpha: 1, duration: 0.25, ease: "power2.out" });
        return;
      }
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    };

    // El centro no se mueve: el translate −50 % del propio punto lo mantiene
    // sobre el ratón mientras cambia de tamaño. Ninguna de las dos curvas se
    // pasa de frenada, así que el punto no rebasa el aro en ningún fotograma.
    const press = () => {
      const flash = medidaDelFlash();
      gsap.to(dotEl, {
        width: flash,
        height: flash,
        duration: 0.28,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const release = () =>
      gsap.to(dotEl, {
        width: reposo,
        height: reposo,
        duration: 0.6,
        ease: "power3.out",
        overwrite: "auto",
      });

    // Al salir de la ventana el puntero se guarda: nunca queda un punto suelto.
    const hide = () => {
      inside = false;
      gsap.to(rootEl, { autoAlpha: 0, duration: 0.2, ease: "power2.out", overwrite: "auto" });
      release();
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    document.documentElement.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      document.documentElement.removeEventListener("mouseleave", hide);
      window.removeEventListener("blur", hide);
      html.classList.remove("has-cursor");
      gsap.killTweensOf([rootEl, ringEl, dotEl]);
      gsap.set([rootEl, ringEl, dotEl], { clearProps: "all" });
    };
  }, []);

  return (
    <div className="cursor" ref={root} aria-hidden="true">
      <div className="cursor__ring" ref={ring}>
        <svg viewBox={`0 0 ${VIEW} ${VIEW}`}>
          <circle className="cursor__circle" cx={VIEW / 2} cy={VIEW / 2} r={RADIUS} />
        </svg>
      </div>
      <div className="cursor__dot" ref={dot} />
    </div>
  );
}
