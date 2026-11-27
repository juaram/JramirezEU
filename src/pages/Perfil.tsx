import { About } from "../components/About";
import { Principles } from "../components/Principles";
import { SectionHead } from "../components/SectionHead";
import { Services } from "../components/Services";
import { manifesto } from "../content";
import { useReveals } from "../lib/useReveals";

export function Perfil() {
  useReveals();

  return (
    <div className="page">
      <About />
      <Principles />
      <Services />

      <section className="block clients">
        <SectionHead
          label="(Clientes)"
          title="Con quién he trabajado"
          aside={`${manifesto.clients.length} en el índice`}
        />
        <ul className="clients__list">
          {manifesto.clients.map((client) => (
            <li className="mono" key={client}>
              {client}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
