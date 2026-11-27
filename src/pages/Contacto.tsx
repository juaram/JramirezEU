import { Contact } from "../components/Contact";
import { useReveals } from "../lib/useReveals";

export function Contacto() {
  useReveals();

  return (
    <div className="page">
      <Contact />
    </div>
  );
}
