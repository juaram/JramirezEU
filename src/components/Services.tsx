import { studio } from "../content";
import { Link } from "../lib/router";
import { SectionHead } from "./SectionHead";

/** «Qué hago»: servicios numerados, al estilo de la lista de la referencia. */
export function Services() {
  return (
    <section className="services">
      <SectionHead
        label="(Qué hago)"
        title="Servicios"
        action={
          <Link to="/perfil" className="arrow-link">
            {/* Todos los servicios <span aria-hidden="true">→</span> */}
          </Link>
        }
      />
      <ul className="services__list">
        {studio.services.map((service) => (
          <li className="service" key={service.n} data-reveal>
            <span className="mono service__n">{service.n}→</span>
            <h3 className="service__title">{service.title}</h3>
            <p className="service__detail">{service.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
