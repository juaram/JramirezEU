import { SectionHead } from "../components/SectionHead";
import { Showcase } from "../components/Showcase";
// import { TitleMarquee } from "../components/TitleMarquee";
import { WorkList } from "../components/WorkList";
import { projects } from "../content";
import { useReveals } from "../lib/useReveals";

const TOTAL = String(projects.length).padStart(2, "0");

/** Proyectos: el índice completo, la cinta con sus títulos y, debajo, la
 *  galería «de cerca» (antes en la portada). */
export function Work() {
  useReveals();

  return (
    <>
      <section className="block page">
        <SectionHead
          label="(Trabajo)"
          title={
            <span>
              Todos los proyectos <sup>({TOTAL})</sup>
            </span>
          }
          aside="2026"
        />
        <WorkList />
      </section>

      {/* <TitleMarquee /> */}
      <Showcase />
    </>
  );
}
