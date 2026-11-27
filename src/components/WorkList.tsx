import { projects } from "../content";
import { Link } from "../lib/router";

export function WorkList() {
  return (
    <ul className="work">
      {projects.map((project) => (
        <li className="work__row" key={project.id} data-reveal>
          <Link to={`/trabajo/${project.id}`} className="work__link">
            <span className="mono work__index">{project.index}</span>
            <span className="work__name">{project.title}</span>
            <span className="mono work__type">{project.kicker}</span>
            <span className="mono work__client">{project.client}</span>
            <span className="mono work__year">{project.year}</span>
            <span className="mono work__cta">
              Ver proyecto <span aria-hidden="true">→</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
