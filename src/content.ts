/* ------------------------------------------------------------------
   Contenido del portfolio. Todos los textos y proyectos viven aquí.
------------------------------------------------------------------ */

export type ArtKind = "contour" | "orbit" | "type" | "grid" | "signal" | "halo";

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  kicker: string;
  client: string;
  year: string;
  role: string;
  scope: string;
  stack: string;
  summary: string;
  body: string;
  note: string;
  /**
   * Imágenes del proyecto (n). En la figura de la página, si hay varias, la
   * rueda del ratón hace fade de una a otra; en el caso de estudio se apilan.
   */
  images: ProjectImage[];
  href: string;
}

export const site = {
  brand: "JRAMIREZ.eu",
  firstName: "Juan",
  role: "Desarrollo web & producto digital",
  place: "La Roca del Vallés, ES",
  coords: "41°34'58''N, 2°19'29''E", 
  timeZone: "Barcelona",
  email: "webmaster@jramirez.eu",
  availability: "Disponible para proyectos — 2026",
  tagline: "Pensar dos veces. Escribir una.",
  intro:
    "Construyo webs y aplicaciones a medida para negocios pequeños: interfaces cuidadas, backends sencillos de mantener y todo lo necesario para que el producto funcione el primer día y siga funcionando un año después.",
  socials: [
    { label: "GitHub", href: "https://github.com/juaram" },
    { label: "Correo", href: "mailto:webmaster@jramirez.eu" },
  ],
  focus: ["Webs a medida", "Producto digital", "Backend & APIs", "Front-end & motion"],
};

export const manifesto = {
  title: "Manifiesto",
  kicker: "Cómo trabajo",
  lead: "Una web no se termina: se mantiene.",
  lines: [
    "Primero el problema, después la herramienta.",
    "Menos dependencias, menos piezas que fallan.",
    "Rendimiento y accesibilidad no son extras.",
  ],
  body: "Trabajo con negocios que necesitan una web o una herramienta de gestión y no quieren depender de una agencia para cambiar un texto. Diseño y programo la misma pieza: front-end, API y base de datos. El resultado suele ser un producto pequeño, rápido y documentado, con un panel para que puedas usarlo sin llamarme.",
  stats: [
    { value: "07", label: "proyectos en el índice" },
    { value: "04", label: "productos propios" },
    { value: "03", label: "clientes" },
    { value: "2026", label: "última entrega" },
  ],
  clients: [
    "Beikit Bakery",
    "La Peluquería de Juan",
    "TwinBrosBurger",
    "Cargas de coche eléctrico",
    "Control Horario",
    "Mi Energía",
    "Mi Contabilidad",
  ],
};

export const studio = {
  title: "Mi Perfil",
  kicker: "Quién programa",
  index: "08",
  body: "Hola, soy Juan. Trabajo desde La Roca del Vallés con negocios de cercanía y proyectos propios. Diseño la interfaz, escribo el front-end, monto la API y dejo el despliegue resuelto para que el producto no dependa de una persona.",
  body2:
    "Prefiero stacks pequeños y aburridos: React o Astro delante, PHP y SQLite o MySQL detrás. Menos capas, menos facturas y más control sobre lo que ocurre cuando alguien pulsa un botón.",
  services: [
    { n: "01", title: "Webs a medida", detail: "Diseño, desarrollo, contenidos, SEO técnico y despliegue." },
    { n: "02", title: "Aplicaciones de gestión", detail: "Reservas, fichajes, finanzas, paneles y permisos." },
    { n: "03", title: "APIs & bases de datos", detail: "PHP, SQLite/MySQL, sesiones, importación y copias." },
    { n: "04", title: "Rendimiento & accesibilidad", detail: "Core Web Vitals, teclado, movimiento reducido y RGPD." },
  ],
  clients: ["Beikit Bakery", "La Peluqueria de Juan", "TwinBros Burger"],
};

export const contact = {
  title: "Contacto",
  kicker: "Siguiente proyecto",
  index: "09",
  lead: "¿Tienes un negocio que necesita una web que funcione?",
  body: "Cuéntame qué haces, qué tiene que resolver la web y para cuándo. Respondo en menos de 48 horas con una propuesta concreta, sin presentaciones de cuarenta diapositivas.",
};

// Perfil y Contacto no están en el menú: su información ya vive en la portada.
export const nav = [{ label: "Proyectos", target: "trabajo" }];


export const projects: Project[] = [
    {
    id: "energia",
    index: "01",
    title: "Mi energía",
    kicker: "Simulador de tarifas Luz & Gas · Analítica de consumos",
    client: "Proyecto propio",
    year: "2026",
    role: "Producto · Backend · Visualización de datos",
    scope: "Comparador de tarifas, consumos, análisis, Datadis y gas",
    stack: "PHP 8.4 · SQLite · JavaScript sin dependencias",
    summary:
      "La factura de la luz, explicada. Compara tarifas con tus consumos reales, no con una media inventada.",
    body: "Mi Energía importa los CSV horarios de la distribuidora y compara tarifas en un rango de fechas: la tarifa en vigor queda bloqueada y las demás se añaden como hipótesis. Los consumos se ven por tramo Punta/Llano/Valle, con filtros y paginación, y el Análisis detecta cargas de coche eléctrico, calcula su coste y compara el consumo mes a mes con el año anterior. El gas tiene su propio comparador y la TUR regulada.",
    note: "Seis temas visuales, usuarios y ajustes, sincronización con Datadis con credenciales cifradas, avisos por correo cuando caduca una tarifa y festivos nacionales automáticos. Todo el front-end y las gráficas están hechos a mano, sin librerías, sobre PHP 8.4 y SQLite en Hostalia.",
    images: [
      {
        src: "/imagenes/energia.jpg",
        alt: "Pantalla de acceso de Mi Energía",
      },
    ],
    href: "https://jramirez.eu/energia/",
  }, 
  {
    id: "lapelu",
    index: "02",
    title: "La Peluquería de Juan",
    kicker: "Reservas & gestión de salón",
    client: "La Peluquería de Juan",
    year: "2026",
    role: "Producto · Front-end · API",
    scope: "Reserva pública, panel de barberos, calendario, idiomas y RGPD",
    stack: "React 19 · TypeScript · Tailwind 4 · PHP 8 · MySQL / SQLite",
    summary:
      "Una barbería que se reserva en tres toques. Citas, profesionales y disponibilidad en un solo sistema.",
    body: "La reserva pública muestra servicios, profesionales y huecos reales sin obligar a crear una cuenta. Detrás, los barberos administradores gestionan calendario, reservas, servicios, usuarios, festivos y ajustes; cada profesional ve su propio día. El email de confirmación incluye un archivo ICS para añadir la cita al calendario.",
    note: "La vista pública está traducida al español, inglés, francés y alemán, con traducción automática opcional de los servicios desde el panel. Incluye páginas legales y aviso de cookies para RGPD/LSSI. La API es PHP sin framework, con sesiones httponly, SQLite en local y MySQL en producción.",
    images: [
      {
        src: "/imagenes/lapelu.jpg",
        alt: "Pantalla de reserva de LaPeluDeJuan con servicios y profesionales",
      },
    ],
    href: "https://lapeludejuan.es",
  },
  {
    id: "cargas",
    index: "03",
    title: "Cargas coche Eléctrico",
    kicker: "Producto digital · Datos",
    client: "Proyecto propio",
    year: "2026",
    role: "Producto · Front-end · API",
    scope: "Recargas, puntos de carga, estadísticas, batería y copias",
    stack: "React · TypeScript · Vite · PHP 8 · MySQL / SQLite",
    summary:
      "Cada recarga, cada kilómetro y cada euro. Un cuaderno de bitácora para el coche eléctrico.",
    body: "La app registra fecha, punto de carga, población, kilómetros, batería inicial y final, kWh, descuento y precio. Con esos datos calcula consumo medio, gasto por mes, ahorro y coste por 100 km, y dibuja la evolución de la batería. Los puntos de carga se gestionan aparte, con logo, precio, potencia y descuento por defecto.",
    note: "Nació como una app con Supabase y se reescribió con una API PHP propia manteniendo aspecto y flujo. El esquema se crea solo, el primer usuario es el propietario y las copias de seguridad se importan y exportan en JSON. En producción corre sobre MySQL; en local, sobre SQLite.",
    images: [
      {
        src: "/imagenes/cargas.jpg",
        alt: "Panel de CargasVE con resumen de recargas, gasto y consumo",
      },
    ],
    href: "https://jramirez.eu/cargas/",
  },
  {
    id: "horas",
    index: "04",
    title: "Control horario",
    kicker: "Registro de jornada · RD 8/2019",
    client: "Proyecto propio",
    year: "2026",
    role: "Producto · Front-end · API",
    scope: "Fichaje, geolocalización, panel admin, informes y CSV",
    stack: "React 19 · TypeScript · Tailwind 4 · PHP 8 · SQLite",
    summary:
      "Fichar sin fricción y cumplir la ley sin papeleo. Registro de jornada con verificación en el puesto.",
    body: "El empleado ficha entrada, salida y pausas desde el móvil; la app comprueba que está cerca del puesto con geolocalización y guarda el registro del día con notas. El historial se filtra por fechas y se exporta a CSV. El panel de administración reúne empleados, fichajes en curso, horas de la semana, usuarios, resumen por trabajador y configuración del radio del puesto.",
    note: "Front-end React compilado a estático y backend PHP sin Node en producción. La API usa JWT HS256 sin dependencias, SQLite con prefijo de tablas y creación automática del esquema. El primer arranque crea el usuario administrador y la base de datos.",
    images: [
      {
        src: "/imagenes/horas.jpg",
        alt: "Pantalla de Control Horario con el fichaje del día y el historial",
      },
    ],
    href: "https://jramirez.eu/horas/",
  },
  {
    id: "cuentas",
    index: "05",
    title: "Mi Contabilidad",
    kicker: "Finanzas personales",
    client: "Proyecto propio",
    year: "2026",
    role: "Producto · Front-end · API",
    scope: "Ingresos, gastos, categorías, estadísticas e importación CSV",
    stack: "React 19 · TypeScript · Tailwind 4 · PHP 8 · MySQL",
    summary:
      "Un libro mayor doméstico que se lee de un vistazo. Sin hojas de cálculo ni fórmulas rotas.",
    body: "El panel resume el mes, el registro permite filtrar y ordenar movimientos, y cada gasto se clasifica por categoría y subcategoría. Las estadísticas muestran la evolución por periodo y las preferencias ajustan la vista. La importación y exportación usan el mismo CSV con separador de punto y coma, fechas ISO y BOM para que Excel no rompa los acentos.",
    note: "El mismo build sirve para dos dominios: la API PHP elige la base de datos según el host. Hostalia no admite PUT ni DELETE, así que los endpoints usan POST con _method. Las credenciales viven fuera del repositorio y el build copia solo lo necesario a dist/api.",
    images: [
      {
        src: "/imagenes/conta.jpg",
        alt: "Pantalla de acceso de Mis Cuentas",
      },
    ],
    href: "https://jramirez.eu/conta/",
  },
    {
    id: "beikit",
    index: "06",
    title: "Beikit Bakery",
    kicker: "Marca & web de pedidos",
    client: "Beikit Bakery · Granollers",
    year: "2026",
    role: "Dirección de arte · Diseño web · Front-end",
    scope: "Web bilingüe, carta, catering, pedidos y redes",
    stack: "React 19 · TypeScript · Vite · Tailwind · Framer Motion",
    summary:
      "Una repostería americana que se pide con los ojos. Web bilingüe con pedido directo a Uber Eats y WhatsApp.",
    body: "Beikit es la pastelería americana de Juan y Anna en Granollers: cookies, cheesecakes, milkshakes y café frío. La web tenía que convertir hambre en pedido, no contar una historia corporativa. Cada sección enseña producto real, con nombre, precio y un camino claro hacia Uber Eats o WhatsApp; el catering tiene su propia ruta para bodas y eventos.",
    note: "El sitio es una SPA en React con i18n propio español/catalán, formularios con React Hook Form, SEO por página y respeto a prefers-reduced-motion. En móvil aparece una barra inferior de pedido y el contenido se sirve con fuentes e imágenes auto-hospedadas.",
    images: [
      {
        src: "/imagenes/beikit.jpg",
        alt: "Portada de Beikit Bakery con cookies y repostería americana",
      },
      {
        src: "/imagenes/beikit01.jpg",
        alt: "Imagen 01 de Beikit Bakery con cookies y repostería americana",
      },
      {
        src: "/imagenes/beikit02.jpg",
        alt: "Pastel de queso de Beikit Bakery con topping de frutos rojos y galletas",
      },
    ],
    href: "https://beikitbakery.com",
  }, 
  {
    id: "twinbros",
    index: "07",
    title: "TwinBros Burger",
    kicker: "Web de restaurante",
    client: "TwinBros Burger",
    year: "2026",
    role: "Dirección de arte · Diseño web · Front-end",
    scope: "Web bilingüe, carta, localización, pedidos y redes",
    stack: "Astro · Tailwind · TypeScript",
    summary:
      "Dos hermanos, dos idiomas y una carta que entra por los ojos. La web que lleva a pedir sin rodeos.",
    body: "La home presenta la hamburguesería, la carta y el local, con el pedido online como acción principal. La versión catalana comparte estructura y contenido traducido, y las páginas legales están adaptadas a cada idioma. El diseño usa la paleta y la tipografía de la marca, con fotografía a sangre y un ritmo muy directo en móvil.",
    note: "Sitio estático generado con Astro y Tailwind, sin framework de JavaScript en el cliente. La i18n está resuelta con rutas /ca y datos compartidos, y el proyecto contempla el despliegue en un subdirectorio /test antes de pasar a la raíz del dominio.",
    images: [
      {
        src: "/imagenes/twinbros.jpg",
        alt: "Portada de TwinBros Burger con hamburguesas y carta",
      },
    ],
    href: "https://twinbrosburger.com/test/",
  },
    {
    id: "fisiobook",
    index: "07",
    title: "Mis citaciones",
    kicker: "Web de reservas de citas",
    client: "Proyecto propio",
    year: "2026",
    role: "",
    scope: "",
    stack: "",
    summary:
      "",
    body: "",
    note: "",
    images: [
      {
        src: "/imagenes/fisiobook.jpg",
        alt: "Portada de Fisiobook",
      },
      {
        src: "/imagenes/fisiobook_01.jpg",
        alt: "Calendario de citas",
      },
    ],
    href: "https://jramirez.eu/fisiobook",
  },
];

