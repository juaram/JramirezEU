import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

const MOTION_KEY = "jr-motion";

export type MotionOverride = "on" | "off" | null;

export { gsap, ScrollTrigger };

/** Preferencia manual guardada por el usuario ("on" / "off"). */
export function getMotionOverride(): MotionOverride {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(MOTION_KEY);
    return value === "on" || value === "off" ? value : null;
  } catch {
    return null;
  }
}

/**
 * El sistema manda por defecto. El botón de movimiento permite saltarse
 * prefers-reduced-motion de forma explícita, sin cambiar la preferencia
 * del sistema operativo.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  const override = getMotionOverride();
  if (override === "on") return false;
  if (override === "off") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function setMotionOverride(value: Exclude<MotionOverride, null>): void {
  try {
    window.localStorage.setItem(MOTION_KEY, value);
  } catch {
    /* almacenamiento no disponible */
  }
  window.location.reload();
}

/**
 * Smooth scroll (Lenis) synced with the GSAP ticker so every
 * ScrollTrigger stays perfectly in step with the virtual scroll.
 */
export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};

  lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  });

  const onScroll = () => ScrollTrigger.update();
  lenis.on("scroll", onScroll);

  const raf = (time: number) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const resync = () => ScrollTrigger.refresh();
  window.addEventListener("resize", resync);
  document.fonts.ready.then(resync).catch(() => {});

  return () => {
    window.removeEventListener("resize", resync);
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToY(y: number, immediate = false) {
  if (lenis) {
    lenis.scrollTo(y, {
      duration: immediate ? 0 : 1.35,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }
  window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
}

export function scrubToY(y: number) {
  if (lenis) {
    lenis.scrollTo(y, { immediate: true });
    return;
  }
  window.scrollTo(0, y);
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  scrollToY(top, false);
}

export function scrollToTop() {
  scrollToY(0, false);
}

export function stopScroll() {
  lenis?.stop();
  document.documentElement.classList.add("is-locked");
}

export function startScroll() {
  lenis?.start();
  document.documentElement.classList.remove("is-locked");
}
