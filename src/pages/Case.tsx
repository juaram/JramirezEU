import { useEffect } from "react";
import { projects } from "../content";
import { Link, useRouter } from "../lib/router";
import { useReveals } from "../lib/useReveals";

const pad = (value: number | string) => String(value).padStart(2, "0");

/** Caso de estudio de un proyecto: meta, resumen, imágenes, detalles y paso entre proyectos. */
export function Case({ id }: { id: string }) {
  const { navigate } = useRouter();
  const at = projects.findIndex((project) => project.id === id);
  useReveals();

  // Proyecto desconocido: de vuelta al índice.
  useEffect(() => {
    if (at < 0) navigate("/trabajo");
  }, [at, navigate]);

  if (at < 0) return null;

  const project = projects[at];
  const next = projects[(at + 1) % projects.length];
  const prev = projects[(at - 1 + projects.length) % projects.length];

  return (
    <article className="case page">
{/*       <Link to="/trabajo" className="mono case__back">
        <span aria-hidden="true">←</span> Trabajo
      </Link> JRJ */}

      <header className="case__head">
        <span className="mono">
          ({pad(project.index)} / {pad(projects.length)})
        </span>
        <h1 className="case__title gum">{project.title}</h1>
        <p className="case__kicker">{project.kicker}</p>
      </header>

      <dl className="case__meta">
        <div>
          <dt>Cliente</dt>
          <dd>{project.client}</dd>
        </div>
        <div>
          <dt>Año</dt>
          <dd>{project.year}</dd>
        </div>
        <div>
          <dt>Rol</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt>Alcance</dt>
          <dd>{project.scope}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{project.stack}</dd>
        </div>
      </dl>

      <section className="case__block">
        <span className="mono sec-label">(Resumen)</span>
        <p className="case__summary gum">{project.summary}</p>
        <p className="case__body">{project.body}</p>
      </section>

      <section className="case__block">
        <span className="mono sec-label">(Imágenes)</span>
        <div className="case__gallery">
          {project.images.map((image, i) => (
            <figure className="case__figure" key={image.src}>
              <img
                src={image.src}
                alt={image.alt}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
              />
              <figcaption className="mono">
                (FIG. {pad(i + 1)}) {project.title} — © {project.year}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="case__block">
        <span className="mono sec-label">(Detalles)</span>
        <p className="case__note">{project.note}</p>
      </section>

      <div className="case__links">
        <a className="arrow-link" href={project.href} target="_blank" rel="noreferrer">
          Ver el sitio en vivo <span aria-hidden="true">↗</span>
        </a>
      </div>

      <nav className="case__nav" aria-label="Otros proyectos">
        <Link to={`/trabajo/${prev.id}`} className="case__next case__next--prev">
          <span className="mono">(Proyecto anterior)</span>
          <span className="case__next-title">
            <span aria-hidden="true">←</span> {prev.title}
          </span>
        </Link>
        <Link to={`/trabajo/${next.id}`} className="case__next case__next--next">
          <span className="mono">(Siguiente proyecto)</span>
          <span className="case__next-title">
            {next.title} <span aria-hidden="true">→</span>
          </span>
        </Link>
      </nav>
    </article>
  );
}
