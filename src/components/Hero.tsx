import { useRef } from "react";
import { site } from "../content";
import { TitleMarquee } from "./TitleMarquee";
import { useKinetic } from "../lib/useKinetic";
// import { Link } from "../lib/router"; JRJ — se usa en el CTA comentado de abajo

const TAGS = [
  "Webs a medida",
  "Producto digital",
  "Backend & APIs",
  "Front-end & motion",
  "React",
  "Astro",
  "TypeScript",
  "PHP",
];

export function Hero() {
  const line1 = useRef<HTMLSpanElement>(null);
  const line2 = useRef<HTMLSpanElement>(null);

  useKinetic({ ref: line1, stagger: 22, duration: 1300, delay: 120, weight: 800 });
  useKinetic({ ref: line2, stagger: 22, duration: 1300, delay: 300, weight: 800 });

  return (
    <section className="hero">
      <div className="hero__meta mono">
        <span>Portfolio</span>
        <span>{site.place}</span>
      </div>

      <h1 className="hero__title gum">
        <span className="hero__title-line" ref={line1}>
          Juan
        </span>{" "}
        <span className="hero__title-line" ref={line2}>
          Ramírez
        </span>
      </h1>

      <div className="hero__foot">
        <p className="hero__intro" data-reveal>
          {site.intro}
        </p>
        <div className="hero__actions">
          {/* <span className="mono hero__hint">↓ Despacio</span> JRJ */}
          {/* <Link to="/trabajo" className="arrow-link">
            Ver el trabajo <span aria-hidden="true">→</span>
          </Link>  JRJ */}
        </div>
      </div>

      {/* Las dos franjas cierran la primera pantalla, pegadas: arriba los
          títulos de los proyectos, debajo los servicios. */}
      <div className="hero__bands">
        <TitleMarquee />

        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1].map((copy) => (
              <ul className="marquee__group" key={copy}>
                {TAGS.map((tag) => (
                  <li className="marquee__item" key={tag}>
                    {tag}
                    <i className="marquee__dot" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
