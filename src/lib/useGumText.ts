import { useEffect } from "react";
import { gsap, prefersReducedMotion } from "./motion";

/** Cuánto del hueco disponible se queda estirado en reposo (el resto es el
 *  recorrido del rebote). */
const REPOSO = 0.82;
/** Aire que se deja entre el final del texto y el borde de la ventana. */
const MARGEN = 8;
/** Estirón máximo, para que el texto siga leyéndose como texto. */
const TOPE = 1.085;

/**
 * Los textos marcados con `.gum` —los que van en color `--title`— se estiran
 * como un chicle al pasar el ratón: el tirón sale del borde izquierdo, se
 * alarga hacia la derecha de golpe, rebota y se queda vibrando mientras el
 * ratón sigue encima; al salir vuelve a su sitio con otro rebote.
 *
 * Todo va en `transform`: no cambia el tamaño de la caja, ni el
 * `letter-spacing`, ni el flujo, así que el texto no refluye ni empuja a lo que
 * tiene al lado. El estirón se topa con el hueco real que le queda a la derecha
 * para no cortarse contra el borde de la ventana. Sin ratón fino o con
 * movimiento reducido no se engancha nada.
 *
 * `key` vuelve a enganchar los textos al cambiar de ruta (el DOM es nuevo).
 */
export function useGumText(key?: unknown) {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const piezas = Array.from(document.querySelectorAll<HTMLElement>(".gum"));

    /** Borde derecho de la tinta: se miden los nodos de texto (en el hero cada
     *  letra es su propio nodo) en vez de la caja, que en los bloques va a todo
     *  el ancho y no dice dónde acaba de verdad el texto. */
    const tinta = (el: HTMLElement) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let right = -Infinity;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const texto = node as Text;
        if (!texto.nodeValue?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(texto);
        const caja = range.getBoundingClientRect();
        if (caja.width > 0) right = Math.max(right, caja.right);
      }
      return right;
    };

    /** Estirón máximo que cabe sin salirse: el hueco que le queda a la derecha
     *  hasta el borde de la ventana (que es donde se recorta), repartido sobre
     *  lo que crece el texto al escalar desde su borde izquierdo. */
    const techo = (el: HTMLElement) => {
      const derecha = tinta(el);
      const ancho = derecha - el.getBoundingClientRect().left;
      const hueco = window.innerWidth - derecha - MARGEN;
      if (!Number.isFinite(ancho) || ancho <= 0 || hueco <= 0) return 1;
      return Math.min(TOPE, 1 + hueco / ancho);
    };

    const tirar = (el: HTMLElement) => {
      const max = techo(el);
      if (max <= 1.004) return; // sin sitio a la derecha: se queda quieto
      const reposo = 1 + (max - 1) * REPOSO;

      gsap.killTweensOf(el);
      gsap
        .timeline({ defaults: { overwrite: "auto" } })
        // El tirón: de golpe hasta el tope, afinándose al estirarse.
        .to(el, { scaleX: max, scaleY: 0.968, skewX: 1.6, duration: 0.22, ease: "power3.out" })
        // El chicle se pasa de largo y vibra hasta asentarse en el estirón.
        .to(el, {
          scaleX: reposo,
          scaleY: 0.982,
          skewX: -0.7,
          duration: 1.15,
          ease: "elastic.out(1, 0.42)",
        })
        // Y el sesgo se endereza despacio.
        .to(el, { skewX: 0, duration: 0.5, ease: "sine.out" });
    };

    const soltar = (el: HTMLElement) => {
      gsap.killTweensOf(el);
      gsap.to(el, {
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        duration: 1.05,
        ease: "elastic.out(1, 0.32)",
        onComplete: () => gsap.set(el, { clearProps: "transform" }),
      });
    };

    const dentro = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      tirar(event.currentTarget as HTMLElement);
    };
    const fuera = (event: PointerEvent) => soltar(event.currentTarget as HTMLElement);

    piezas.forEach((el) => {
      el.addEventListener("pointerenter", dentro);
      el.addEventListener("pointerleave", fuera);
    });

    return () => {
      piezas.forEach((el) => {
        el.removeEventListener("pointerenter", dentro);
        el.removeEventListener("pointerleave", fuera);
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: "transform" });
      });
    };
  }, [key]);
}
