import { projects } from "../content";

/** Segundos por título: la duración del bucle crece con el número de proyectos,
 *  así la cinta mantiene el ritmo aunque la lista se alargue. */
const SECONDS_PER_TITLE = 5.4;

/** Cinta con los títulos del índice, justo encima de la galería. Se imprime dos
 *  veces y se desplaza media anchura, así que el bucle no tiene costura; la
 *  segunda copia va oculta a los lectores de pantalla para no repetir la lista.
 *  El contenido sale entero de `projects`: añadir un proyecto al contenido lo
 *  añade aquí sin tocar este componente. */
export function TitleMarquee() {
  const seconds = Math.round(projects.length * SECONDS_PER_TITLE);

  return (
    <section className="titles" aria-label="Índice de proyectos">
      <div className="titles__viewport">
        <div className="titles__track" style={{ animationDuration: `${seconds}s` }}>
          {[0, 1].map((copy) => (
            <ul
              className={copy === 1 ? "titles__group titles__group--copy" : "titles__group"}
              key={copy}
              aria-hidden={copy === 1 ? "true" : undefined}
            >
              {projects.map((project) => (
                <li className="titles__item" key={project.id}>
                  <span className="mono titles__index">{project.index}</span>
                  {project.title}
                  <i className="titles__dot" aria-hidden="true" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
