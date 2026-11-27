import { useEffect, useLayoutEffect, useRef } from "react";
import { Cursor } from "./components/Cursor";
import { Nav } from "./components/Nav";
import { SiteFooter } from "./components/Contact";
import { Home } from "./pages/Home";
import { Work } from "./pages/Work";
import { Case } from "./pages/Case";
import { Perfil } from "./pages/Perfil";
import { Contacto } from "./pages/Contacto";
import {
  gsap,
  initSmoothScroll,
  prefersReducedMotion,
  ScrollTrigger,
  scrubToY,
} from "./lib/motion";
import { registerPageExit, RouterProvider, useRouter } from "./lib/router";
import { useGumText } from "./lib/useGumText";

function Routed() {
  const { path, navigate } = useRouter();
  const shell = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const barCovering = useRef(false);
  const firstRender = useRef(true);

  // Los textos en `--title` se dejan estirar como un chicle al pasar el ratón.
  useGumText(path);

  const segments = path.split("/").filter(Boolean);
  const known =
    segments.length === 0 ||
    (segments[0] === "trabajo" && segments.length <= 2) ||
    segments[0] === "perfil" ||
    segments[0] === "contacto";

  // Salida medida en la referencia: la página se retira hacia arriba con fade
  // mientras una barra sube a cubrir la vista (520 ms, curva in-out).
  useLayoutEffect(() => {
    registerPageExit(async () => {
      if (prefersReducedMotion()) return;
      const page = shell.current;
      const barEl = bar.current;
      const tl = gsap.timeline();
      if (page) tl.to(page, { y: -64, opacity: 0, duration: 0.52, ease: "power2.inOut" }, 0);
      if (barEl) {
        // y en % (no yPercent): GSAP ya lee el translateY(101%) del CSS como
        // desplazamiento, y mezclar ambos sistemas dejaba la barra fuera.
        tl.fromTo(barEl, { y: "101%" }, { y: "0%", duration: 0.52, ease: "power4.inOut" }, 0);
        barCovering.current = true;
      }
      await tl.then();
    });
    return () => registerPageExit(null);
  }, []);

  // Entrada: la barra se retira y la página nueva sube a su sitio (+80 px).
  useLayoutEffect(() => {
    const page = shell.current;
    const barEl = bar.current;
    const first = firstRender.current;
    firstRender.current = false;

    scrubToY(0);
    ScrollTrigger.refresh();

    if (prefersReducedMotion()) return;

    const tl = gsap.timeline();
    if (barEl && barCovering.current) {
      barCovering.current = false;
      tl.fromTo(barEl, { y: "0%" }, { y: "-101%", duration: 0.52, ease: "power4.inOut" }, 0);
    }
    if (page) {
      tl.fromTo(
        page,
        { y: first ? 40 : 80, opacity: 0 },
        { y: 0, opacity: 1, duration: first ? 0.6 : 0.7, ease: "expo.out" },
        first ? 0 : 0.12,
      );
    }
  }, [path]);

  // Ruta desconocida: vuelta a la portada.
  useEffect(() => {
    if (!known) navigate("/");
  }, [known, navigate]);

  let content = <Home />;
  if (!known) content = <></>;
  else if (segments[0] === "trabajo") {
    content = segments[1] ? <Case id={segments[1]} /> : <Work />;
  } else if (segments[0] === "perfil") content = <Perfil />;
  else if (segments[0] === "contacto") content = <Contacto />;

  return (
    <>
      <div className="transition__bar" ref={bar} aria-hidden="true" />
      <div className="page-shell" ref={shell} key={path}>
        {content}
      </div>
    </>
  );
}

export default function App() {
  useEffect(() => {
    const dispose = initSmoothScroll();
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      window.clearTimeout(timer);
      dispose();
    };
  }, []);

  return (
    <RouterProvider>
      <Cursor />
      <Nav />
      <main>
        <Routed />
      </main>
      <SiteFooter />
    </RouterProvider>
  );
}
