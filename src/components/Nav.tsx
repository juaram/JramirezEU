import { nav, site } from "../content";
import { Link, useRouter } from "../lib/router";
import { ThemeToggle } from "./ThemeToggle";

const ROUTES: Record<string, string> = {
  trabajo: "/trabajo",
  estudio: "/perfil",
  contacto: "/contacto",
};

export function Nav() {
  const { path } = useRouter();

  return (
    <header className="nav">
      <Link to="/" className="nav__brand" aria-label={`${site.brand} — inicio`}>
        {site.brand}
      </Link>
      <nav className="nav__links" aria-label="Navegación principal">
        {nav.map((item) => {
          const to = ROUTES[item.target];
          const active = path === to || path.startsWith(`${to}/`);
          return (
            <Link key={item.target} to={to} className={`nav__link${active ? " is-active" : ""}`}>
              {item.label}
            </Link>
          );
        })}
      </nav>
      {/* <span className="nav__meta mono">{site.availability}</span> JRJ */}
      <ThemeToggle />
    </header>
  );
}
