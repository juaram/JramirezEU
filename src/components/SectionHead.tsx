import type { ReactNode } from "react";

interface SectionHeadProps {
  /** Etiqueta de sección: se pasa desde las páginas, aunque el marcado que la
   *  pintaba está comentado (JRJ). Se ignora de momento. */
  label?: string;
  title: ReactNode;
  aside?: ReactNode;
  action?: ReactNode;
}

/** Cabecera editorial de sección: (etiqueta), título grande y datos a la derecha. */
export function SectionHead({ title, aside, action }: SectionHeadProps) {
  return (
    <header className="sec-head">
      {/* <span className="mono sec-head__label">{label}</span>  JRJ */}
      <h2 className="sec-head__title gum">{title}</h2>
      {aside ? <span className="mono sec-head__aside">{aside}</span> : null}
      {action ? <div className="sec-head__action">{action}</div> : null}
    </header>
  );
}
