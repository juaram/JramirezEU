import { manifesto } from "../content";
import { SectionHead } from "./SectionHead";

/** «Cómo trabajo»: principios numerados, texto y cifras del manifiesto. */
export function Principles() {
  return (
    <section className="principles">
      <SectionHead
        label="(Cómo trabajo)"
        title={manifesto.lead}
        aside={manifesto.title}
      />
      <ol className="principles__list">
        {manifesto.lines.map((line, i) => (
          <li className="principles__row" key={line}>
            <span className="mono principles__n">{String(i + 1).padStart(2, "0")}→</span>
            <span className="principles__line">{line}</span>
          </li>
        ))}
      </ol>
      <p className="principles__body">{manifesto.body}</p>
      <ul className="stats">
        {manifesto.stats.map((stat) => (
          <li className="stat" key={stat.label}>
            <span className="stat__value">{stat.value}</span>
            <span className="mono stat__label">{stat.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
