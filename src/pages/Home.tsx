import { About } from "../components/About";
import { Contact } from "../components/Contact";
import { Hero } from "../components/Hero";
import { Principles } from "../components/Principles";
import { Services } from "../components/Services";
import { useReveals } from "../lib/useReveals";

/** Portada: presentación —con la cinta de títulos y el marquee de servicios al
 *  pie del hero—, perfil, principios, servicios y contacto. La galería «de
 *  cerca» y el índice de proyectos viven en /trabajo, desde el menú. */
export function Home() {
  useReveals();

  return (
    <>
      <Hero />

      <About />
      <Principles />
      <Services />
      <Contact />
    </>
  );
}
