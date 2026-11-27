import { projects } from "../content";

const SLIDES = projects.flatMap((project) =>
  project.images.map((image) => ({ ...image, project })),
);

const pad = (value: number | string) => String(value).padStart(2, "0");

/** Galería «de cerca»: marquee continuo y sin fin. La tira se imprime dos
 *  veces y se desplaza media anchura, así que el bucle no tiene costura; el
 *  segundo grupo va oculto a los lectores de pantalla para no repetir los pies
 *  de foto. Se detiene al pasar el ratón y, con movimiento reducido, se
 *  recorre a mano. */
export function Showcase() {
  return (
    <section className="shots">
      <div className="shots__head mono">
        <span>Proyecto ({pad(SLIDES.length)})</span>
        {/* <span className="shots__label">(De cerca)</span>  JRJ */}
        <span>En bucle</span>
      </div>
      <div className="shots__viewport">
        <div className="shots__track">
          {[0, 1].map((copy) => (
            <div
              className={copy === 1 ? "shots__group shots__group--copy" : "shots__group"}
              key={copy}
              aria-hidden={copy === 1 ? "true" : undefined}
            >
              {SLIDES.map((slide, i) => (
                <figure className="shot" key={`${slide.src}-${i}`}>
                  <img src={slide.src} alt={slide.alt} loading="lazy" draggable={false} />
                  <figcaption className="mono">
                    ({pad(slide.project.index)}) {slide.project.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
