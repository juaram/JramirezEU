import { useRef } from "react";
import { studio } from "../content";
import { useKinetic } from "../lib/useKinetic";

const STATEMENT = `${studio.body} ${studio.body2}`;

/** Bloque «(Hola)»: la presentación sale de su máscara palabra a palabra. */
export function About() {
  const text = useRef<HTMLParagraphElement>(null);

  useKinetic({
    ref: text,
    unit: "word",
    stagger: 30,
    duration: 650,
    delay: 60,
    weight: 500,
    onScroll: true,
  });

  return (
    <section className="about">
      <span className="mono sec-label">(Hola)</span>
      <p className="about__text" ref={text}>
        {STATEMENT}
      </p>
    </section>
  );
}
