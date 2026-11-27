# Juan Ramírez — Portfolio

Landing de portfolio con una regla interactiva en el margen derecho.
Cada capítulo se anuncia con una franja propia entre capítulos: el título
entra desde la regla, cruza esa franja y crece hasta escala editorial antes
de que aparezca el contenido.

## Stack

- **Vite + React + TypeScript**
- **GSAP / ScrollTrigger** para el vuelo de los títulos, el parallax y las entradas
- **Lenis** para el scroll suave sincronizado con el ticker de GSAP
- CSS propio con tokens de diseño (sin frameworks)
- Tipografía: Dosis variable (toda la escala, 200–800; sin itálicas reales)

## Arrancar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build de producción
npm run preview
```

## Editar el contenido

Todo el texto, los proyectos, el manifiesto, los servicios y los datos de
contacto están en **`src/content.ts`**. El nombre de marca, el email, las redes
y los clientes se cambian ahí.

Cada proyecto usa una captura real en **`public/imagenes/`** (`beikit.jpg`,
`lapelu.jpg`, `cargas.jpg`, `horas.jpg`, `energia.jpg`, `conta.jpg` y
`twinbros.jpg`). La imagen se declara en el campo `image` de cada proyecto y se
sirve dentro de `.art-frame__inner`; las piezas SVG de `Artwork.tsx` quedan solo
para la portada y la página de perfil.

## Cómo funciona la regla

- `.ruler` (en `src/components/Ruler.tsx`) es fija y mapea **toda la altura del
  documento** en una escala de 0 a 100.
- Los marcadores de sección se colocan en su posición real dentro del documento.
- La ventana móvil representa el viewport; la línea azul marca el centro de lectura.
- Se puede **arrastrar** o pulsar sobre la regla para navegar, y pulsar un
  marcador para saltar a esa sección.
- `useFlyingTitle` mide el ancho disponible de la franja (`.chapter__opener`),
  elige el mayor tamaño que cabe en ella y anima `fontSize` y `x` con un
  ScrollTrigger con `scrub`.
- La franja es un bloque normal con alto fijo y `overflow: clip`: el título vive
  ahí y nunca puede pisar el texto, la imagen o los botones del capítulo. Su
  altura se ajusta con `--opener-h` en `src/styles/global.css`.
- El título se apoya en el borde inferior de la franja (`justify-content:
  flex-end`), así que al terminar de crecer queda pegado al contenido. La
  franja mide `--opener-h` (25svh en escritorio) y el tamaño del título se
  topa en el 95 % de esa altura, de modo que la tinta de acentos y
  descendentes siempre cabe dentro.
- Los capítulos arrancan su contenido arriba: en los proyectos la figura va al
  borde superior y el texto se apoya abajo; el manifiesto reparte titular y
  cifras entre los dos bordes (`align-content: space-between`).
- El título usa `mix-blend-mode: difference`; la franja tiene fondo opaco para
  que la inversión funcione también sobre el papel.

## Detalles

- Tema claro / oscuro con persistencia en `localStorage`.
- Puntero propio con ratón (`src/components/Cursor.tsx`): un **punto de color**
  que va pegado al ratón y un **círculo punteado** que lo sigue de cerca —se
  queda atrás mientras el ratón corre y cae encima de él en cuanto se para—. Al
  mantener pulsado, el punto crece en píxeles hasta el **borde interior** del
  círculo (modo flash), se para ahí sin pisar los puntos del perímetro ni
  sobrepasarlo, y vuelve a su tamaño al soltar. Mientras dibuja, el puntero del
  sistema se retira (`html.has-cursor`); la capa va por encima de la cabecera.
  Los tamaños salen de `.cursor__ring` / `.cursor__dot` en el CSS y los colores
  de los tokens `--cursor-dot` / `--cursor-ring`, así que el puntero se ajusta
  entero desde la hoja de estilos (el flash se calcula desde el aro, no desde
  números fijos). Sin ratón fino o con movimiento reducido no se dibuja: se
  queda el puntero del sistema.
- Los textos en `--title` —nombre del hero, cabeceras de sección, titular de
  contacto y título y resumen de cada caso— se estiran como un **chicle** al
  pasar el ratón (`src/lib/useGumText.ts`): el tirón sale de su borde
  izquierdo, se alargan hacia la derecha, rebotan y se quedan vibrando; al
  salir vuelven a su sitio con otro rebote. Todo va en `transform`, así que no
  refluyen ni empujan nada, y el estirón se topa con el hueco real que queda a
  la derecha para no cortarse contra el borde de la ventana.
- Grano y scanlines sutiles.
- Overlay de caso de estudio con bloqueo de scroll, cierre con `Esc` y foco devuelto.
- El marquee de clientes vive dentro de la portada, en la franja de papel justo
  encima de «FIG. 00 — CAMPO DE MEDIDA».
- El hero cierra con dos franjas pegadas: la cinta con los títulos de los
  proyectos y, debajo, el marquee de servicios (misma tipografía y mismo alto,
  separadas por una sola línea). En `/trabajo` esa misma cinta va entre el
  índice y la galería «de cerca».
- La cinta de títulos sale entera de `content.ts`: una vuelta por proyecto (la
  galería, por imagen) y la duración del bucle ajustada a la lista. Corre de
  izquierda a derecha, al revés que el marquee y que la galería; las tres tiras
  van a sangre, en bucle continuo y sin costura, se detienen con el ratón encima
  y —con movimiento reducido— pasan a recorrerse a mano.
- Respeta `prefers-reduced-motion`: sin animaciones de scroll y títulos legibles
  en su posición de la regla. Si el sistema pide movimiento reducido, aparece un
  botón **«Activar animaciones»**; la elección se guarda en `localStorage`
  (`jr-motion`) y se puede deshacer con **«Desactivar»**.

## Desplegar

Cualquier hosting estático: `npm run build` genera `dist/`.

Para Apache (Hostalia), `public/.htaccess` se copia a `dist/.htaccess` en cada
build: fuerza HTTPS y el host sin `www`, sirve `index.html` en rutas sin archivo
(fallback de SPA, salvo `/assets/`), comprime, cachea un año los assets con hash
de Vite y un mes las imágenes de `imagenes/`, y añade cabeceras de seguridad.
HSTS queda comentado a propósito.
