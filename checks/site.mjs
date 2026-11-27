// Comprueba el nuevo diseño (editorial, estilo referencia) en la build de
// producción con rutas reales:
// - la portada compone hero —cerrado con la cinta de los títulos de los
//   proyectos y, debajo, el marquee de servicios—, (Hola), principios, servicios
//   y contacto con los datos reales, sin la galería «de cerca» ni el índice de
//   proyectos (los dos viven ahora en /trabajo, que se abre desde el menú,
//   reducido a «Proyectos»);
// - /trabajo abre con la galería «de cerca» y debajo el índice completo;
// - las rutas /trabajo, /trabajo/:id, /perfil y /contacto responden (SPA);
// - el caso de estudio muestra la ficha completa y enlaza al anterior y al
//   siguiente (anterior a la izquierda, siguiente a la derecha; apilados en
//   una columna en móvil);
// - /trabajo encadena índice, cinta de títulos y galería «de cerca»; las dos
//   tiras se desplazan solas en bucle infinito (marquee sin costura) y se
//   detienen mientras el ratón está encima;
// - los movimientos medidos en la referencia están activos: tipografía
//   cinética del nombre, hover de filas con padding animado y transición de
//   página con salida fade+slide y barra que cubre;
// - el selector de tema vive en la cabecera (última posición de la derecha),
//   enseña en reposo solo el icono del modo activo y despliega las tres
//   opciones con su texto al pasar el ratón o al tocarlo (táctil); aplica
//   claro/oscuro/sistema, lo recuerda y sigue al esquema del sistema en modo
//   sistema;
// - los textos en --title se estiran como un chicle al pasar el ratón (desde
//   la izquierda, sin salirse) y vuelven a su sitio al salir;
// - el puntero propio sustituye al del sistema con ratón: un punto de color
//   pegado al ratón, un círculo punteado que se queda atrás y lo alcanza
//   cuando el ratón se para, y el punto creciendo hasta el perímetro del
//   círculo mientras se mantiene pulsado; en táctil y con movimiento reducido
//   no se dibuja;
// - sin errores de consola ni desbordes horizontales (escritorio y móvil).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";

const ROOT = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PORT = 4191;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const send = async (file) => {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  };
  const target = normalize(join(ROOT, url.endsWith("/") ? `${url}index.html` : url));
  if (target.startsWith(normalize(ROOT))) {
    try {
      await send(target);
      return;
    } catch {
      /* cae al fallback SPA */
    }
  }
  // SPA: cualquier ruta sin extensión sirve index.html (igual que el .htaccess).
  if (!extname(url)) {
    try {
      await send(join(ROOT, "index.html"));
      return;
    } catch {
      /* 404 */
    }
  }
  res.writeHead(404).end("not found");
});
await new Promise((resolve) => server.listen(PORT, resolve));

const browser = await chromium.launch({ channel: "msedge" });
const results = [];
let failed = 0;

function record(ok, data) {
  if (!ok) failed++;
  results.push({ ok, ...data });
}

// Si un paso se queda esperando (un selector que no aparece, una ruta que no
// llega), se informa de todo lo comprobado hasta ahí en vez de terminar en
// silencio: el paso que falla cuenta como fallo.
function report() {
  for (const r of results) console.log(JSON.stringify(r));
  console.log(failed === 0 ? "SITE OK" : `SITE FAILED (${failed})`);
}

process.on("unhandledRejection", (error) => {
  record(false, { what: "el recorrido del check llegó hasta el final", error: String(error) });
  report();
  process.exit(1);
});

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

const open = async (path) => {
  await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: "load" });
  await page.waitForTimeout(700);
};

// --- portada ------------------------------------------------------------
await open("/");
const home = await page.evaluate(() => {
  const rows = [...document.querySelectorAll(".work__row")];
  return {
    title: (document.querySelector(".hero__title")?.textContent ?? "").replace(/\s+/g, " ").trim(),
    nav: [...document.querySelectorAll(".nav__link")].map((a) => a.textContent.trim()),
    navHrefs: [...document.querySelectorAll(".nav__link")].map((a) => a.getAttribute("href") ?? ""),
    heroCta: document.querySelector(".hero__actions a")?.getAttribute("href") ?? "",
    rows: rows.length,
    firstRow: rows[0]?.querySelector(".work__name")?.textContent ?? "",
    rowHrefs: rows.map((r) => r.querySelector("a")?.getAttribute("href") ?? ""),
    marquee: document.querySelectorAll(".marquee__item").length,
    // La cinta de títulos cierra el hero, justo encima del marquee de servicios.
    titles: (() => {
      const titles = document.querySelector(".titles");
      const marquee = document.querySelector(".marquee");
      const hero = document.querySelector(".hero");
      const groups = [...document.querySelectorAll(".titles__group")];
      const track = document.querySelector(".titles__track");
      const anim = track?.getAnimations()[0];
      const timing = anim?.effect?.getTiming();
      const item = document.querySelector(".titles__item");
      const tag = document.querySelector(".marquee__item");
      const box = (el) => el?.getBoundingClientRect();
      return {
        perGroup: groups.map((g) => g.querySelectorAll(".titles__item").length),
        // Dentro del hero y pegada al marquee, que va debajo.
        inHero: Boolean(titles?.closest(".hero")),
        aboveMarquee: Boolean(
          titles &&
            marquee &&
            titles.compareDocumentPosition(marquee) & Node.DOCUMENT_POSITION_FOLLOWING &&
            titles.nextElementSibling === marquee,
        ),
        flush:
          Math.round(box(titles)?.bottom ?? -1) === Math.round(box(marquee)?.top ?? -2) &&
          Math.round(box(marquee)?.bottom ?? -1) === Math.round(box(hero)?.bottom ?? -2),
        // Los dos son franjas con fondo: la línea de separación es una sola.
        marqueeTopBorder: marquee ? getComputedStyle(marquee).borderTopWidth : "",
        titlesBottomBorder: titles ? getComputedStyle(titles).borderBottomWidth : "",
        // Mismos tamaños de letra que el marquee de servicios.
        itemFont: item ? getComputedStyle(item).fontSize : "",
        tagFont: tag ? getComputedStyle(tag).fontSize : "",
        heights: [box(titles), box(marquee)].map((r) => Math.round(r?.height ?? -1)),
        anim: anim && timing
          ? {
              name: anim.animationName ?? "",
              duration: Math.round(Number(timing.duration)),
              iterations: Number(timing.iterations),
              direction: anim.effect?.getTiming().direction ?? "",
              state: anim.playState,
            }
          : null,
      };
    })(),
    shots: document.querySelectorAll(".shot").length,
    about: (document.querySelector(".about__text")?.textContent ?? "").trim().length,
    principles: document.querySelectorAll(".principles__row").length,
    stats: document.querySelectorAll(".stat").length,
    services: document.querySelectorAll(".service").length,
    mail: document.querySelector(".contact__mail")?.getAttribute("href") ?? "",
    heroMasks: document.querySelectorAll(".hero__title .k__mask").length,
    heroAnims: document
      .getAnimations()
      .filter((a) => String(a.effect?.target?.className ?? "").includes("k__char")).length,
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  };
});

record(home.heroMasks >= 10 && home.heroAnims > 0, {
  what: "el nombre entra letra a letra (máscara + morfado de fuente variable)",
  heroMasks: home.heroMasks,
  heroAnims: home.heroAnims,
});

record(home.title === "Juan Ramírez", {
  what: "hero con el nombre grande",
  title: home.title,
});
record(home.nav.join("|") === "Proyectos" && home.navHrefs[0] === "/trabajo", {
  what: "el menú queda solo con «Proyectos» (perfil y contacto ya están en la portada)",
  nav: home.nav,
  navHrefs: home.navHrefs,
});
record(home.rows === 0 && home.navHrefs.includes("/trabajo"), {
  what: "la portada ya no lista los proyectos; el índice se abre desde el menú",
  rows: home.rows,
  heroCta: home.heroCta,
});
record(home.marquee >= 16 && home.shots === 0 && home.rows === 0, {
  what: "la portada cierra con el marquee y ya no trae ni galería ni índice",
  marquee: home.marquee,
  shots: home.shots,
});
record(home.about > 300 && home.principles === 3 && home.stats === 4 && home.services === 4, {
  what: "(Hola), principios, cifras y servicios con los datos actuales",
  about: home.about,
  principles: home.principles,
  stats: home.stats,
  services: home.services,
});
record(home.mail === "mailto:juan@jramirez.eu", {
  what: "contacto con el correo del sitio",
  mail: home.mail,
});

record(
  home.titles.perGroup[0] === home.titles.perGroup[1] &&
    home.titles.perGroup[0] >= 7 &&
    home.titles.inHero &&
    home.titles.aboveMarquee &&
    home.titles.flush &&
    home.titles.marqueeTopBorder === "0px" &&
    home.titles.titlesBottomBorder === "1px" &&
    home.titles.itemFont === home.titles.tagFont &&
    // Mismo alto, salvo el redondeo de subpíxel de las dos líneas de texto.
    Math.abs(home.titles.heights[0] - home.titles.heights[1]) <= 1 &&
    home.titles.anim?.name === "marquee" &&
    home.titles.anim.iterations === Infinity &&
    home.titles.anim.direction === "reverse" &&
    home.titles.anim.state === "running",
  {
    what: "el hero cierra con la cinta de títulos encima del marquee de servicios: misma letra y mismo alto, pegadas y separadas por una sola línea",
    perGroup: home.titles.perGroup,
    inHero: home.titles.inHero,
    aboveMarquee: home.titles.aboveMarquee,
    flush: home.titles.flush,
    borders: [home.titles.marqueeTopBorder, home.titles.titlesBottomBorder],
    fonts: [home.titles.itemFont, home.titles.tagFont],
    heights: home.titles.heights,
    anim: home.titles.anim,
  },
);

// Y se mueve al contrario que el marquee: de izquierda a derecha.
const heroTrackOffset = () =>
  page.evaluate(
    () =>
      new DOMMatrixReadOnly(
        getComputedStyle(document.querySelector(".titles__track")).transform,
      ).m41,
  );
const h1 = await heroTrackOffset();
await page.waitForTimeout(1200);
const h2 = await heroTrackOffset();
record(h2 > h1 + 20, {
  what: "la cinta del hero va de izquierda a derecha (al contrario que el marquee de servicios)",
  h1: Math.round(h1),
  h2: Math.round(h2),
});

// --- chicle: los textos en --title se estiran con el ratón ----------------
// Se mide la escala real del transform (no el ancho de la caja) y el borde
// derecho del texto, para comprobar que crece desde la izquierda, se topa
// antes de la ventana y vuelve a su sitio al soltar.
const gumAt = async (selector) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    // Borde derecho de la tinta: la caja de un bloque va a todo el ancho y no
    // dice dónde acaba el texto; se miden los nodos de texto.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let right = -Infinity;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.nodeValue?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      if (box.width > 0) right = Math.max(right, box.right);
    }
    return {
      gum: el.classList.contains("gum"),
      color: css.color,
      origen: css.transformOrigin,
      escala: Math.round(new DOMMatrixReadOnly(css.transform).a * 1000) / 1000,
      izquierda: Math.round(rect.left * 10) / 10,
      textoDerecha: Math.round(right),
      ventana: window.innerWidth,
    };
  }, selector);

const colorTitulo = await page.evaluate(() => {
  const probe = document.createElement("i");
  probe.style.color = "var(--title)";
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
});

const chicle = { color: colorTitulo };
chicle.antes = await gumAt(".hero__title");
chicle.contacto = await gumAt(".contact__lead");
await page.locator(".hero__title").hover();
await page.waitForTimeout(240);
chicle.tiron = await gumAt(".hero__title");
await page.waitForTimeout(1500);
chicle.reposo = await gumAt(".hero__title");
await page.mouse.move(1430, 880);
await page.waitForTimeout(1400);
chicle.suelto = await gumAt(".hero__title");

record(
  chicle.antes.gum &&
    chicle.contacto.gum &&
    chicle.antes.color === colorTitulo &&
    chicle.contacto.color === colorTitulo &&
    // Crece desde la izquierda: el borde izquierdo no se mueve (el sesgo del
    // tirón ensancha la caja unos píxeles, de ahí la tolerancia).
    chicle.antes.origen.startsWith("0px") &&
    Math.abs(chicle.tiron.izquierda - chicle.antes.izquierda) <= 3 &&
    // Tirón y estirón mantenido, con el texto dentro de la ventana.
    chicle.tiron.escala > 1.05 &&
    chicle.reposo.escala > 1.05 &&
    chicle.reposo.escala <= chicle.tiron.escala &&
    chicle.tiron.textoDerecha <= chicle.tiron.ventana &&
    // Al salir vuelve exactamente a su posición original.
    Math.abs(chicle.suelto.escala - 1) <= 0.001 &&
    Math.abs(chicle.suelto.izquierda - chicle.antes.izquierda) <= 0.5,
  {
    what: "los textos en --title se estiran como un chicle al pasar el ratón (desde la izquierda, sin salirse) y vuelven a su sitio al salir",
    colorTitulo: chicle.color,
    antes: chicle.antes,
    tiron: chicle.tiron,
    reposo: chicle.reposo,
    suelto: chicle.suelto,
    contacto: chicle.contacto,
  },
);

// --- selector de tema: claro / oscuro / sistema --------------------------
const selector = await page.evaluate(() => {
  const box = document.querySelector(".theme");
  const nav = document.querySelector(".nav");
  const labels = [...document.querySelectorAll(".theme__label")];
  const icons = [...document.querySelectorAll(".theme__icon")];
  const boxRect = box?.getBoundingClientRect();
  const navRect = nav?.getBoundingClientRect();
  return {
    inNav: Boolean(box && box.parentElement === nav),
    lastInNav: Boolean(box && nav && nav.lastElementChild === box),
    rightGap: boxRect && navRect ? Math.round(navRect.right - boxRect.right) : -1,
    offLine:
      boxRect && navRect
        ? Math.round(
            Math.abs(boxRect.top + boxRect.height / 2 - (navRect.top + navRect.height / 2)),
          )
        : -1,
    labels: labels.map((el) => el.textContent.trim().toLowerCase()),
    // El ancho recortado de cada opción (max-width + overflow): en reposo solo
    // la activa ocupa sitio, y su texto está recogido.
    optionWidths: [...document.querySelectorAll(".theme__option")].map((el) =>
      Math.round(el.getBoundingClientRect().width),
    ),
    visibleLabels: labels.filter((el) => el.getBoundingClientRect().width > 2).length,
    icons: icons.length,
    boxWidth: boxRect ? Math.round(boxRect.width) : -1,
    activeIcon: document.querySelector(".theme__option.is-active .theme__icon")?.textContent.trim() ?? "",
  };
});

record(
  selector.inNav && selector.lastInNav && selector.rightGap >= 0 && selector.rightGap <= 46 && selector.offLine <= 2,
  {
    what: "el selector de tema está en la cabecera, en la última posición de la derecha",
    inNav: selector.inNav,
    lastInNav: selector.lastInNav,
    rightGap: selector.rightGap,
    offLine: selector.offLine,
  },
);

record(selector.labels.join("|") === "claro|oscuro|sistema", {
  what: "selector de tema con las tres opciones",
  opciones: selector.labels,
});

record(
  selector.optionWidths.filter((w) => w > 4).length === 1 &&
    selector.visibleLabels === 0 &&
    selector.icons === 3 &&
    selector.boxWidth <= 60 &&
    selector.activeIcon.length > 0,
  {
    what: "en reposo solo se ve el icono del modo activo, sin texto ni las otras dos",
    optionWidths: selector.optionWidths,
    visibleLabels: selector.visibleLabels,
    boxWidth: selector.boxWidth,
    activeIcon: selector.activeIcon,
  },
);

// Al pasar el ratón se despliegan las tres opciones con su texto.
await page.locator(".theme").hover();
await page.waitForTimeout(600);
const desplegado = await page.evaluate(() => {
  const labels = [...document.querySelectorAll(".theme__label")];
  return {
    anchos: labels.map((el) => Math.round(el.getBoundingClientRect().width)),
    texto: labels.map((el) => el.textContent.trim().toLowerCase()).join("|"),
  };
});
record(
  desplegado.anchos.every((w) => w > 10) && desplegado.texto === "claro|oscuro|sistema",
  {
    what: "con el ratón encima se despliegan las tres opciones con su texto",
    ...desplegado,
  },
);

// El selector se despliega al pasar el ratón: hay que pasar por él antes de
// pulsar una opción, igual que haría una persona.
const chooseTheme = async (label) => {
  await page.locator(".theme").hover();
  await page.waitForTimeout(520);
  await page.locator(".theme__option", { hasText: label }).click();
  await page.waitForTimeout(300);
};

await chooseTheme("Oscuro");
await open("/"); // recarga: el tema elegido debe persistir
const dark = await page.evaluate(() => ({
  mode: document.documentElement.getAttribute("data-theme"),
  bg: getComputedStyle(document.body).backgroundColor,
  stored: localStorage.getItem("jr-theme"),
}));
record(dark.mode === "dark" && dark.bg === "rgb(11, 11, 12)" && dark.stored === "dark", {
  what: "modo oscuro aplicado, con la paleta oscura, y recordado tras recargar",
  ...dark,
});

await chooseTheme("Sistema");
await page.emulateMedia({ colorScheme: "dark" });
await page.waitForTimeout(300);
const sysDark = await page.evaluate(() => ({
  mode: document.documentElement.getAttribute("data-theme"),
  stored: localStorage.getItem("jr-theme"),
}));
await page.emulateMedia({ colorScheme: "light" });
await page.waitForTimeout(300);
const sysLight = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
record(sysDark.stored === "system" && sysDark.mode === "dark" && sysLight === "light", {
  what: "modo sistema sigue el esquema del sistema operativo",
  sysDark,
  sysLight,
});

await chooseTheme("Claro");
record(home.scrollW <= home.clientW + 1, {
  what: "portada sin desbordes horizontales",
  scrollW: home.scrollW,
  clientW: home.clientW,
});

// --- puntero: punto que sigue al ratón y círculo que lo alcanza ----------
// Lienzo en unidades del aro (el `viewBox` de `Cursor.tsx`); solo se usa para
// comprobar que la escala cuadra.
const VIEW_UNITS = 44;
const centroDe = async (sel) => {
  const box = await page.locator(sel).boundingBox();
  return box
    ? { x: box.x + box.width / 2, y: box.y + box.height / 2, ancho: Math.round(box.width * 10) / 10 }
    : { x: NaN, y: NaN, ancho: -1 };
};
const lejos = (a, b) => Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 10) / 10;

await page.mouse.move(620, 640);
await page.waitForTimeout(900);
const puntero = await page.evaluate((lienzoEsperado) => {
  const root = document.querySelector(".cursor");
  const circle = document.querySelector(".cursor__circle");
  const css = circle ? getComputedStyle(circle) : null;
  const dash = css ? css.strokeDasharray.split(/[\s,]+/).map((v) => parseFloat(v)) : [];
  const radio = circle ? Number(circle.getAttribute("r")) : -1;
  const svg = document.querySelector(".cursor__ring svg");
  const nav = document.querySelector(".nav");
  return {
    hasCursor: document.documentElement.classList.contains("has-cursor"),
    // El puntero del sistema se retira mientras el de la web dibuja.
    nativo: getComputedStyle(document.body).cursor,
    display: root ? getComputedStyle(root).display : "",
    capa: root ? Number(getComputedStyle(root).zIndex) : -1,
    navCapa: nav ? Number(getComputedStyle(nav).zIndex) : -1,
    // Los tamaños salen del CSS, así que se miden en vez de darlos por
    // supuestos: el aro y el punto pueden cambiar de tamaño sin tocar el check.
    anillo: Math.round(document.querySelector(".cursor__ring")?.getBoundingClientRect().width ?? -1),
    punto: Math.round(document.querySelector(".cursor__dot")?.getBoundingClientRect().width ?? -1),
    trazo: css ? parseFloat(css.strokeWidth) : -1,
    radio,
    // Lienzo del dibujo (viewBox): el aro se escala de ahí a su caja, y con él
    // el trazo, así que el borde interior hay que calcularlo en la misma escala.
    lienzo: svg ? Number(svg.viewBox.baseVal.width) || lienzoEsperado : -1,
    // Círculo a puntos y no de trazo continuo: guion mínimo y hueco regular.
    guion: dash[0],
    puntos: dash[1] ? Math.round((2 * Math.PI * radio) / dash[1]) : -1,
    remate: css?.strokeLinecap ?? "",
  };
}, VIEW_UNITS);

record(
  puntero.hasCursor &&
    puntero.nativo === "none" &&
    puntero.display === "block" &&
    puntero.capa > puntero.navCapa &&
    puntero.anillo >= 24 &&
    puntero.punto > 0 &&
    puntero.punto < puntero.anillo / 2 &&
    puntero.guion < 1 &&
    puntero.puntos === 16 &&
    puntero.remate === "round",
  {
    what: "el puntero propio se dibuja por encima de todo: círculo de 16 puntos con el punto de color dentro y el puntero del sistema retirado",
    ...puntero,
  },
);

// El punto va pegado al ratón; el círculo llega detrás y lo alcanza al parar.
const enReposo = { punto: await centroDe(".cursor__dot"), anillo: await centroDe(".cursor__ring") };
const OBJETIVO = { x: 1180, y: 300 };
await page.mouse.move(OBJETIVO.x, OBJETIVO.y);
await page.waitForTimeout(130);
const enMarcha = { punto: await centroDe(".cursor__dot"), anillo: await centroDe(".cursor__ring") };
await page.waitForTimeout(1100);
const yaParado = { punto: await centroDe(".cursor__dot"), anillo: await centroDe(".cursor__ring") };
record(
  lejos(enReposo.punto, enReposo.anillo) <= 1.5 &&
    lejos(enMarcha.punto, OBJETIVO) <= 1.5 &&
    lejos(enMarcha.anillo, OBJETIVO) > 60 &&
    lejos(yaParado.punto, OBJETIVO) <= 1.5 &&
    lejos(yaParado.anillo, OBJETIVO) <= 1.5,
  {
    what: "el punto va con el ratón y el círculo lo sigue: se queda atrás mientras corre y lo alcanza cuando se para",
    reposo: lejos(enReposo.punto, enReposo.anillo),
    enMarcha: { punto: lejos(enMarcha.punto, OBJETIVO), anillo: lejos(enMarcha.anillo, OBJETIVO) },
    yaParado: { punto: lejos(yaParado.punto, OBJETIVO), anillo: lejos(yaParado.anillo, OBJETIVO) },
  },
);

// Flash: mientras se mantiene pulsado, el punto crece hasta el borde interior
// del círculo —sin pisar los puntos del perímetro ni sobrepasarlo— y vuelve a
// su tamaño al soltar. Se mira también durante el crecimiento, porque un
// rebote en la curva se saldría del aro aunque acabara dentro. Se pulsa sobre
// el titular (texto, sin enlaces) y la ruta no debe moverse.
await page.mouse.move(620, 640);
await page.waitForTimeout(900);
const puntoAntes = await centroDe(".cursor__dot");
await page.mouse.down();
const anchos = [];
for (let i = 0; i < 7; i++) {
  await page.waitForTimeout(60);
  anchos.push((await centroDe(".cursor__dot")).ancho);
}
const puntoPulsado = await centroDe(".cursor__dot");
await page.mouse.up();
await page.waitForTimeout(1000);
const puntoSuelto = await centroDe(".cursor__dot");
// Borde interior del aro (radio menos medio trazo, en la escala a la que se
// dibuja) y, desde ahí, medio trazo más de aire: ahí es donde debe pararse el
// punto, sin llegar a pisar los puntos del perímetro.
const escala = puntero.anillo / puntero.lienzo;
const bordeInterior = (2 * puntero.radio - puntero.trazo) * escala;
const hastaDondeCrece = bordeInterior - puntero.trazo * escala;
record(
  puntoAntes.ancho === puntero.punto &&
    Math.abs(puntoPulsado.ancho - hastaDondeCrece) <= 2 &&
    Math.max(...anchos) <= bordeInterior &&
    lejos(puntoPulsado, { x: 620, y: 640 }) <= 1.5 &&
    puntoSuelto.ancho === puntoAntes.ancho &&
    lejos(puntoSuelto, { x: 620, y: 640 }) <= 1.5 &&
    page.url().endsWith("/"),
  {
    what: "al pulsar, el punto crece hasta el borde interior del círculo (modo flash), sin pisar el perímetro ni sobrepasarlo, y vuelve a su tamaño al soltar",
    antes: puntoAntes.ancho,
    pulsado: puntoPulsado.ancho,
    duranteElFlash: anchos,
    circulo: puntero.anillo,
    bordeInterior,
    hastaDondeCrece,
    suelto: puntoSuelto.ancho,
    url: page.url(),
  },
);

// --- cinta de títulos, justo encima de la galería ------------------------
await open("/trabajo");
const cinta = await page.evaluate(() => {
  const titles = document.querySelector(".titles");
  const shots = document.querySelector(".shots");
  const list = document.querySelector(".work");
  const track = document.querySelector(".titles__track");
  const groups = [...document.querySelectorAll(".titles__group")];
  const anim = track?.getAnimations()[0];
  const timing = anim?.effect?.getTiming();
  const items = (group) => [...(group?.querySelectorAll(".titles__item") ?? [])];
  const perGroup = groups.map((g) => items(g).length);
  return {
    groups: groups.length,
    copyHidden: groups[1]?.getAttribute("aria-hidden") === "true",
    perGroup,
    // La cinta sale del contenido: un título por proyecto del índice.
    rows: list?.querySelectorAll(".work__row").length ?? -1,
    strip: items(groups[0]).map((el) => el.textContent.replace(/\s+/g, " ").trim()),
    names: [...(list?.querySelectorAll(".work__index, .work__name") ?? [])].map((el) =>
      el.textContent.trim(),
    ),
    // Encima de la galería y pegada a ella, después del índice.
    aboveGallery: Boolean(
      titles && shots && titles.compareDocumentPosition(shots) & Node.DOCUMENT_POSITION_FOLLOWING,
    ),
    adjacent: Boolean(titles && shots && shots.previousElementSibling === titles),
    afterList: Boolean(
      titles && list && list.compareDocumentPosition(titles) & Node.DOCUMENT_POSITION_FOLLOWING,
    ),
    navH: Math.round(document.querySelector(".nav")?.getBoundingClientRect().height ?? 0),
    titlesTop: Math.round(titles?.getBoundingClientRect().top ?? -1),
    anim: anim && timing
      ? {
          name: anim.animationName ?? "",
          duration: Math.round(Number(timing.duration)),
          iterations: Number(timing.iterations),
          state: anim.playState,
        }
      : null,
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  };
});
// Cada fila del índice aporta su número y su nombre, en ese orden.
const indices = cinta.names.filter((_, i) => i % 2 === 0);
const titulos = cinta.names.filter((_, i) => i % 2 === 1);
record(
  cinta.groups === 2 &&
    cinta.copyHidden &&
    cinta.perGroup[0] === cinta.rows &&
    cinta.perGroup[0] === cinta.perGroup[1] &&
    cinta.rows >= 7 &&
    // La misma vuelta que en la portada: las dos salen del contenido.
    cinta.perGroup[0] === home.titles.perGroup[0] &&
    cinta.strip.join("|") === indices.map((n, i) => `${n}${titulos[i]}`).join("|") &&
    cinta.aboveGallery &&
    cinta.adjacent &&
    cinta.afterList &&
    cinta.titlesTop >= cinta.navH &&
    cinta.scrollW <= cinta.clientW + 1,
  {
    what: "/trabajo lleva una cinta con un título por proyecto (elaborada desde el contenido) justo encima de la galería, a sangre y sin desbordes",
    groups: cinta.groups,
    perGroup: cinta.perGroup,
    rows: cinta.rows,
    strip: cinta.strip.slice(0, 3),
    aboveGallery: cinta.aboveGallery,
    adjacent: cinta.adjacent,
    titlesTop: cinta.titlesTop,
    navH: cinta.navH,
  },
);
record(
  cinta.anim?.name === "marquee" &&
    cinta.anim.iterations === Infinity &&
    cinta.anim.state === "running" &&
    // El ritmo no depende del número de proyectos: la duración se recalcula con
    // la lista, así que el paso por título se mantiene entre estos márgenes.
    cinta.anim.duration / cinta.perGroup[0] >= 4000 &&
    cinta.anim.duration / cinta.perGroup[0] <= 7000,
  {
    what: "la cinta lleva el bucle infinito cargado y en marcha, con la duración ajustada al número de proyectos",
    anim: cinta.anim,
    perTitle: Math.round(cinta.anim ? cinta.anim.duration / cinta.perGroup[0] : -1),
  },
);

const titlesViewport = page.locator(".titles__viewport");
await titlesViewport.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
const titlesOffset = () =>
  page.evaluate(
    () =>
      new DOMMatrixReadOnly(
        getComputedStyle(document.querySelector(".titles__track")).transform,
      ).m41,
  );
const c1 = await titlesOffset();
await page.waitForTimeout(1200);
const c2 = await titlesOffset();
record(c2 > c1 + 20, {
  what: "la cinta de títulos se desplaza sola hacia la derecha",
  c1: Math.round(c1),
  c2: Math.round(c2),
});

await titlesViewport.hover();
await page.waitForTimeout(250);
const c3 = await titlesOffset();
const cintaState = await page.evaluate(
  () => document.querySelector(".titles__track")?.getAnimations()[0]?.playState ?? "",
);
await page.waitForTimeout(900);
const c4 = await titlesOffset();
record(cintaState === "paused" && Math.abs(c4 - c3) < 1, {
  what: "con el ratón encima la cinta de títulos se detiene",
  state: cintaState,
  c3: Math.round(c3),
  c4: Math.round(c4),
});

// --- galería «de cerca»: marquee continuo -------------------------------
await open("/trabajo");
const galeria = await page.evaluate(() => {
  const shots = document.querySelector(".shots");
  const list = document.querySelector(".work");
  const viewport = document.querySelector(".shots__viewport");
  const track = document.querySelector(".shots__track");
  const groups = [...document.querySelectorAll(".shots__group")];
  const anim = track?.getAnimations()[0];
  const timing = anim?.effect?.getTiming();
  return {
    groups: groups.length,
    copyHidden: groups[1]?.getAttribute("aria-hidden") === "true",
    // Cada grupo repite la vuelta entera: 9 diapositivas.
    perGroup: groups.map((g) => g.querySelectorAll(".shot").length),
    captions: [...(groups[0]?.querySelectorAll(".shot figcaption") ?? [])].map((el) =>
      el.textContent.replace(/\s+/g, " ").trim(),
    ),
    head: (document.querySelector(".shots__head")?.textContent ?? "").replace(/\s+/g, " ").trim(),
    // La galería cierra /trabajo: va después del índice, no encima.
    afterList: Boolean(
      shots && list && list.compareDocumentPosition(shots) & Node.DOCUMENT_POSITION_FOLLOWING,
    ),
    navH: Math.round(document.querySelector(".nav")?.getBoundingClientRect().height ?? 0),
    shotsTop: Math.round(shots?.getBoundingClientRect().top ?? -1),
    viewportLeft: Math.round(viewport?.getBoundingClientRect().left ?? -1),
    // El −50 % del desplazamiento solo cierra el bucle sin costura si los dos
    // grupos miden igual y suman la anchura entera de la tira.
    groupW: groups.map((g) => Math.round(g.getBoundingClientRect().width)),
    trackW: Math.round(track?.getBoundingClientRect().width ?? -1),
    anim: anim && timing
      ? {
          name: anim.animationName ?? "",
          duration: Math.round(Number(timing.duration)),
          iterations: Number(timing.iterations),
          state: anim.playState,
        }
      : null,
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  };
});
record(    galeria.groups === 2 &&
    galeria.copyHidden &&
    galeria.perGroup.join(",") === "9,9" &&
    galeria.afterList &&
    galeria.shotsTop >= galeria.navH &&
    galeria.viewportLeft === 0 &&
    galeria.captions[0] === "(01) Mi energía" &&
    galeria.captions[8] === "(07) TwinBros Burger" &&
    galeria.head.startsWith("Proyecto (09)") &&
    galeria.head.endsWith("En bucle") &&
    Math.abs(galeria.groupW[0] - galeria.groupW[1]) <= 1 &&
    Math.abs(galeria.trackW - galeria.groupW[0] * 2) <= 2 &&
    galeria.scrollW <= galeria.clientW + 1,
  {
    what: "/trabajo encadena el índice con la galería «de cerca», a sangre, con las dos copias iguales y sin desbordes",
    groups: galeria.groups,
    perGroup: galeria.perGroup,
    afterList: galeria.afterList,
    shotsTop: galeria.shotsTop,
    navH: galeria.navH,
    groupW: galeria.groupW,
    trackW: galeria.trackW,
    head: galeria.head,
    first: galeria.captions[0],
  },
);
record(
  galeria.anim?.name === "marquee" &&
    galeria.anim.duration >= 20000 &&
    galeria.anim.iterations === Infinity &&
    galeria.anim.state === "running",
  {
    what: "la tira lleva el bucle infinito cargado y en marcha",
    anim: galeria.anim,
  },
);

// La cinta se mueve de verdad: dos lecturas del desplazamiento separadas en el
// tiempo, sin tocar el ratón.
const viewport = page.locator(".shots__viewport");
await viewport.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
const trackOffset = () =>
  page.evaluate(
    () =>
      new DOMMatrixReadOnly(
        getComputedStyle(document.querySelector(".shots__track")).transform,
      ).m41,
  );
const x1 = await trackOffset();
await page.waitForTimeout(1200);
const x2 = await trackOffset();
record(x2 < x1 - 20, {
  what: "la galería se desplaza sola hacia la izquierda",
  x1: Math.round(x1),
  x2: Math.round(x2),
});

// Con el ratón encima se detiene (y la posición deja de cambiar).
await viewport.hover();
await page.waitForTimeout(250);
const x3 = await trackOffset();
const state = await page.evaluate(
  () => document.querySelector(".shots__track")?.getAnimations()[0]?.playState ?? "",
);
await page.waitForTimeout(900);
const x4 = await trackOffset();
record(state === "paused" && Math.abs(x4 - x3) < 1, {
  what: "con el ratón encima la galería se detiene",
  state,
  x3: Math.round(x3),
  x4: Math.round(x4),
});

// --- hover de fila: padding animado 0 → 28px ----------------------------
await open("/trabajo");
const rowHover = page.locator('.work__link[href="/trabajo/beikit"]');
await rowHover.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await rowHover.hover();
await page.waitForTimeout(750);
const hoverPad = await rowHover.evaluate((el) => getComputedStyle(el).paddingLeft);
record(hoverPad === "28px", {
  what: "hover de fila: padding animado 0 → 28 px (0.6 s)",
  padding: hoverPad,
});

// --- transición de página: salida fade+slide + barra ---------------------
await open("/trabajo");
const rowNav = page.locator('.work__link[href="/trabajo/beikit"]');
await rowNav.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
await rowNav.click();
await page.waitForTimeout(300);
const mid = await page.evaluate(() => {
  const shell = document.querySelector(".page-shell");
  const bar = document.querySelector(".transition__bar");
  const ty = bar ? new DOMMatrixReadOnly(getComputedStyle(bar).transform).m42 : NaN;
  return {
    opacity: shell ? Number(getComputedStyle(shell).opacity) : 1,
    barY: ty,
    viewport: window.innerHeight,
  };
});
await page.waitForURL("**/trabajo/beikit");
await page.waitForTimeout(700);
const settled = await page.evaluate(() => {
  const shell = document.querySelector(".page-shell");
  const bar = document.querySelector(".transition__bar");
  return {
    opacity: shell ? Number(getComputedStyle(shell).opacity) : 0,
    barY: bar ? new DOMMatrixReadOnly(getComputedStyle(bar).transform).m42 : 0,
  };
});
record(
  mid.opacity < 0.9 &&
    Math.abs(mid.barY) < mid.viewport &&
    Math.abs(settled.opacity - 1) < 0.02 &&
    settled.barY < -mid.viewport * 0.9,
  {
    what: "transición de página: sale con fade+slide, la barra cubre y se retira",
    midOpacity: mid.opacity,
    midBarY: Math.round(mid.barY),
    viewport: mid.viewport,
    settledOpacity: settled.opacity,
    settledBarY: Math.round(settled.barY),
  },
);

// --- caso de estudio ----------------------------------------------------
await page.waitForTimeout(300);

const caso = await page.evaluate(() => ({
  title: document.querySelector(".case__title")?.textContent ?? "",
  meta: [...document.querySelectorAll(".case__meta dt")].map((el) => el.textContent.toLowerCase()),
  figures: document.querySelectorAll(".case__figure").length,
  live: document.querySelector(".case__links a")?.getAttribute("href") ?? "",
  next: document.querySelector(".case__next--next")?.getAttribute("href") ?? "",
  nextTitle: (document.querySelector(".case__next--next .case__next-title")?.textContent ?? "").trim(),
  prev: document.querySelector(".case__next--prev")?.getAttribute("href") ?? "",
  prevTitle: (document.querySelector(".case__next--prev .case__next-title")?.textContent ?? "").trim(),
  pagerBoxes: [".case__next--prev", ".case__next--next"].map((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top) };
  }),
  pager: document.querySelector(".case__nav")?.getAttribute("aria-label") ?? "",
  scrollW: document.documentElement.scrollWidth,
  clientW: document.documentElement.clientWidth,
}));

record(
  caso.title === "Beikit Bakery" &&
    caso.meta.length === 5 &&
    ["cliente", "año", "rol", "alcance", "stack"].every((label) => caso.meta.includes(label)),
  {
    what: "el caso muestra la ficha completa del proyecto",
    title: caso.title,
    meta: caso.meta,
  },
);
record(caso.figures === 3 && caso.live === "https://beikitbakery.com", {
  what: "imágenes y enlace al sitio en vivo",
  figures: caso.figures,
  live: caso.live,
});
record(
  caso.next === "/trabajo/twinbros" &&
    caso.nextTitle.startsWith("TwinBros Burger") &&
    caso.nextTitle.endsWith("→"),
  {
    what: "enlace al siguiente proyecto",
    next: caso.next,
    nextTitle: caso.nextTitle,
  },
);
record(
  caso.prev === "/trabajo/cuentas" &&
    caso.prevTitle.startsWith("←") &&
    caso.prevTitle.includes("Mi Contabilidad"),
  {
    what: "enlace al proyecto anterior (el último cuando se está en el primero)",
    prev: caso.prev,
    prevTitle: caso.prevTitle,
  },
);
const [cajaPrev, cajaNext] = caso.pagerBoxes;
const mitad = caso.clientW / 2;
record(
  caso.pager === "Otros proyectos" &&
    Boolean(cajaPrev && cajaNext) &&
    Math.abs(cajaPrev.top - cajaNext.top) < 2 &&
    cajaPrev.left < mitad &&
    cajaNext.left > mitad &&
    cajaNext.right > cajaPrev.right,
  {
    what: "el anterior va a media izquierda y el siguiente a media derecha, en la misma fila",
    pager: caso.pager,
    prev: cajaPrev,
    next: cajaNext,
    mid: Math.round(mitad),
  },
);

// El hover empuja cada ficha hacia su lado: el anterior hacia la derecha, el
// siguiente hacia la izquierda, en lugar de mover los dos igual.
const pad = async (sel) => {
  await page.locator(sel).hover();
  await page.waitForTimeout(800);
  return page.evaluate((s) => {
    const cs = getComputedStyle(document.querySelector(s));
    return { left: parseFloat(cs.paddingLeft), right: parseFloat(cs.paddingRight) };
  }, sel);
};
const hoverPrev = await pad(".case__next--prev");
const hoverNext = await pad(".case__next--next");
record(
  hoverPrev.left === 28 &&
    hoverPrev.right === 0 &&
    hoverNext.left === 0 &&
    hoverNext.right === 28,
  {
    what: "hover del paso entre proyectos: cada ficha se separa hacia su lado",
    prev: hoverPrev,
    next: hoverNext,
  },
);
record(caso.scrollW <= caso.clientW + 1, {
  what: "caso de estudio sin desbordes horizontales",
  scrollW: caso.scrollW,
  clientW: caso.clientW,
});

await page.locator(".case__next--next").click();
await page.waitForURL("**/trabajo/twinbros");
record(page.url().endsWith("/trabajo/twinbros"), {
  what: "la navegación al siguiente proyecto cambia la ruta",
  url: page.url(),
});

await page.locator(".case__next--prev").click();
await page.waitForURL("**/trabajo/beikit");
record(page.url().endsWith("/trabajo/beikit"), {
  what: "la navegación al proyecto anterior vuelve a la ficha de origen",
  url: page.url(),
});

// --- rutas directas (SPA) ----------------------------------------------
await open("/trabajo/cargas");
const directo = await page.evaluate(() => document.querySelector(".case__title")?.textContent ?? "");
record(directo === "Cargas coche Eléctrico", {
  what: "carga directa de /trabajo/:id (fallback SPA)",
  title: directo,
});

await open("/trabajo");
const indice = await page.evaluate(() => document.querySelectorAll(".work__row").length);
record(indice === 7, { what: "/trabajo lista los 7 proyectos", rows: indice });

await open("/perfil");
const perfil = await page.evaluate(() => ({
  services: document.querySelectorAll(".service").length,
  clients: document.querySelectorAll(".clients__list li").length,
}));
record(perfil.services === 4 && perfil.clients === 7, {
  what: "/perfil con servicios y clientes",
  ...perfil,
});

await open("/contacto");
const contacto = await page.evaluate(
  () => document.querySelector(".contact__mail")?.getAttribute("href") ?? "",
);
record(contacto === "mailto:juan@jramirez.eu", {
  what: "/contacto con el correo del sitio",
  mail: contacto,
});

record(errors.length === 0, {
  what: "sin errores de consola en todas las rutas",
  consoleErrors: errors,
});

// --- móvil --------------------------------------------------------------
const movil = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
});
const movilErrors = [];
movil.on("console", (m) => m.type() === "error" && movilErrors.push(m.text()));
movil.on("pageerror", (e) => movilErrors.push(String(e)));
await movil.goto(`http://localhost:${PORT}/`, { waitUntil: "load" });
await movil.waitForTimeout(700);
const small = await movil.evaluate(() => ({
  rows: document.querySelectorAll(".work__row").length,
  nav: Boolean(document.querySelector(".nav__links")),
  themeInNav: Boolean(document.querySelector(".nav .theme")),
  themeLabelW: Math.round(document.querySelector(".theme__label")?.getBoundingClientRect().width ?? -1),
  scrollW: document.documentElement.scrollWidth,
  clientW: document.documentElement.clientWidth,
  // Sin ratón no hay puntero propio: se queda el del sistema.
  hasCursor: document.documentElement.classList.contains("has-cursor"),
  punteroDisplay: (() => {
    const root = document.querySelector(".cursor");
    return root ? getComputedStyle(root).display : "";
  })(),
  console: 0,
}));
record(
  small.rows === 0 &&
    small.nav &&
    small.themeInNav &&
    small.themeLabelW < 2 &&
    small.scrollW <= small.clientW + 1 &&
    movilErrors.length === 0,
  {
    what: "móvil: portada sin el índice de proyectos, sin desbordes ni errores",
    ...small,
    consoleErrors: movilErrors,
  },
);
record(!small.hasCursor && small.punteroDisplay === "none", {
  what: "móvil: sin puntero propio (el táctil se queda con el del sistema)",
  hasCursor: small.hasCursor,
  punteroDisplay: small.punteroDisplay,
});

// El selector de tema en táctil: sin hover, el primer toque despliega y el
// segundo elige (antes el toque caía en una opción de ancho cero y no pasaba
// nada).
await movil.locator(".theme").tap();
await movil.waitForTimeout(600);
const abierto = await movil.evaluate(() => ({
  isOpen: document.querySelector(".theme")?.classList.contains("is-open") ?? false,
  anchos: [...document.querySelectorAll(".theme__label")].map((el) =>
    Math.round(el.getBoundingClientRect().width),
  ),
  scrollW: document.documentElement.scrollWidth,
  clientW: document.documentElement.clientWidth,
}));
record(abierto.isOpen && abierto.anchos.every((w) => w > 10), {
  what: "móvil: el primer toque despliega las tres opciones",
  ...abierto,
});
record(abierto.scrollW <= abierto.clientW + 1, {
  what: "móvil: la cabecera desplegada tampoco desborda",
  scrollW: abierto.scrollW,
  clientW: abierto.clientW,
});

await movil.locator(".theme__option", { hasText: "Oscuro" }).tap();
await movil.waitForTimeout(400);
const tocado = await movil.evaluate(() => ({
  mode: document.documentElement.getAttribute("data-theme"),
  stored: localStorage.getItem("jr-theme"),
  isOpen: document.querySelector(".theme")?.classList.contains("is-open") ?? false,
  anchos: [...document.querySelectorAll(".theme__label")].map((el) =>
    Math.round(el.getBoundingClientRect().width),
  ),
  bg: getComputedStyle(document.body).backgroundColor,
}));
record(
  tocado.mode === "dark" &&
    tocado.stored === "dark" &&
    tocado.bg === "rgb(11, 11, 12)" &&
    !tocado.isOpen &&
    tocado.anchos.every((w) => w < 2),
  {
    what: "móvil: el segundo toque cambia de modo y el selector se recoge",
    ...tocado,
  },
);
// El paso entre proyectos en móvil: las dos fichas apiladas en una columna.
await movil.goto(`http://localhost:${PORT}/trabajo/beikit`, { waitUntil: "load" });
await movil.waitForTimeout(700);
const pagerMovil = await movil.evaluate(() => {
  const cajas = [".case__next--prev", ".case__next--next"].map((sel) => {
    const el = document.querySelector(sel);
    const r = el.getBoundingClientRect();
    return { left: Math.round(r.left), top: Math.round(r.top) };
  });
  return {
    cajas,
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  };
});
record(
  pagerMovil.cajas[0].left === pagerMovil.cajas[1].left &&
    pagerMovil.cajas[1].top > pagerMovil.cajas[0].top &&
    pagerMovil.scrollW <= pagerMovil.clientW + 1,
  {
    what: "móvil: anterior y siguiente apilados en una columna, sin desbordes",
    ...pagerMovil,
  },
);
await movil.close();

await browser.close();
server.close();

report();
process.exit(failed === 0 ? 0 : 1);
