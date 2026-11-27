import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { scrollToY } from "./motion";

interface RouterValue {
  path: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterValue>({ path: "/", navigate: () => {} });

const clean = (to: string) => (to.startsWith("/") ? to : `/${to}`);

/** Animación de salida que la página registra antes de cambiar de ruta. */
type ExitRunner = () => Promise<void>;
let exitRunner: ExitRunner | null = null;
let navigating = false;

export function registerPageExit(runner: ExitRunner | null) {
  exitRunner = runner;
}

/**
 * Router mínimo sobre History API: rutas reales (/trabajo/beikit) sin añadir
 * dependencias. El .htaccess de public/ ya sirve index.html en cualquier ruta.
 * Antes de cambiar de ruta deja que la página actual se retire (transición).
 */
export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => clean(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setPath(clean(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const next = clean(to);
    if (navigating) return;

    if (next === window.location.pathname) {
      scrollToY(0);
      return;
    }

    const swap = () => {
      window.history.pushState({}, "", next);
      setPath(next);
    };

    if (exitRunner) {
      navigating = true;
      void exitRunner()
        .catch(() => {})
        .finally(() => {
          navigating = false;
          swap();
        });
    } else {
      swap();
    }
  }, []);

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    // El navegador abre en pestaña nueva si se pulsa con modificadores.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
