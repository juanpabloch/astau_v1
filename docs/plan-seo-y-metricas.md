# Plan Maestro de SEO Técnico, Rendimiento (CWV) y Analítica Digital — ASTAU Yoga Studio

> **Proyecto:** ASTAU Yoga Studio (Recoleta, Ciudad Autónoma de Buenos Aires)  
> **Objetivo de Negocio:** Posicionamiento orgánico local en CABA (Recoleta / Barrio Norte / Palermo), visibilidad de prácticas y equipo docente, y captación medible de clientes (reservas vía WhatsApp y consultas de abonos).  
> **Stack Tecnológico Actual:** HTML5 + CSS3 (Custom Properties) + Vanilla JavaScript ES5/ES6 sin frameworks (`index.html`, `clases/index.html`, `astau/index.html`, `404.html`, `assets/data/clases.json`).  
> **Infraestructura de Despliegue:** GitHub Pages (`juanpabloch/astau_v1` + dominio propio vía `CNAME`).  
> **Fecha de Auditoría:** Noviembre 2026

---

## Resumen Ejecutivo: Diagnóstico Inicial del Repositorio Actual

Tras auditar el código fuente real del proyecto, la arquitectura de **ASTAU** presenta una base sólida de **Progressive Enhancement** (MPA estática de 3 rutas físicas con hidratación en cliente desde `clases.json`), pero exhibe **6 bloqueantes críticos** que hoy impiden su indexación, posicionamiento y medición:

1. **Bloqueo total de rastreo (`robots.txt`) y desajuste en `../tools/publicar-dominio.sh`:** `robots.txt` contiene `Disallow: /` a la espera de ejecutar `../tools/publicar-dominio.sh` (ubicado fuera del repo `astau_v1/`). Sin embargo, dicho script hoy apunta a `../web` en lugar de `../astau_v1`, carece de permisos de ejecución (`chmod +x`), no genera el archivo `CNAME` requerido por GitHub Pages y no incluye directivas `Disallow` selectivas ni actualiza archivos `.js` (`config.js`).
2. **Desalineación severa de URLs (`/equipo/` vs `/astau/`):** La carpeta fue renombrada a `/astau/`, pero `sitemap.xml`, la etiqueta `<link rel="canonical">`, `og:url`, `BreadcrumbList` y los 5 esquemas `Person` dentro de `astau/index.html` siguen apuntando a `/equipo/` (una ruta 404). Google descartará `/astau/` intentando consolidarla hacia un 404.
3. **Placeholders sin resolver (`DOMINIO-PENDIENTE.example`):** Todos los `canonical`, `og:url`, `og:image`, `sitemap.xml` y bloques JSON-LD apuntan a un dominio ficticio.
4. **Rutas rotas en `404.html`:** Incluye un error tipográfico en CSS (`/astau_v1/assetscss/tokens.css` sin barra `/`) y mezcla rutas de subdirectorio de GitHub Pages (`/astau_v1/assets/...`) con enlaces a raíz (`/`, `/clases/`), lo cual romperá estilos o navegación al activar el dominio propio.
5. **Cuellos de botella en Core Web Vitals (LCP e INP):**
   - **96 MB en `assets/video/`** (incluyendo `hero-astau_v2.mp4` de 47 MB en el repo y descargas iniciales en `preload="auto"` de 3.9 MB a 9.3 MB que compiten con el LCP en redes móviles).
   - Títulos `<h1>` con clase `.reveal` (`opacity: 0` hasta que carga y ejecuta `main.js`) y `initSutraLine()` que registra un listener `wheel` con `{ passive: false }` global y muta cientos de nodos `<span class="sutra-word">` por frame.
6. **Analítica apagada y sin atribución de valor comercial:** `window.ASTAU_CONFIG.analytics.provider` está vacío (`""`), no existe integración con Google Tag Manager (`dataLayer`), no se miden estados virtuales (`?practica=`, modales `#constanza-iselli`), y los clics a WhatsApp desde horarios pierden el día, la hora, la guía y el valor monetario potencial del abono en ARS.

---

## EJE 1: AUDITORÍA Y ARQUITECTURA SEO TÉCNICO (Enfoque SPA / Híbrido JS en GitHub Pages)

### 1.1. Indexabilidad y Rastreo con JavaScript (WRS de Googlebot)

Googlebot procesa sitios con JavaScript en **dos fases**:
1. **Fase 1 (Crawling & Instant Indexing):** Lee el HTML crudo descargado del servidor HTTP antes de ejecutar JS. Extrae `<title>`, `<meta name="robots">`, `<link rel="canonical">` y enlaces `<a href>`.
2. **Fase 2 (Web Rendering Service - WRS):** Ejecuta JavaScript con Chromium headless para construir el DOM renderizado.

#### Diagnóstico de `assets/js/main.js` frente a Googlebot:
* **Riesgo de Divergencia (Content Drift) en `/clases/`:** `clases/index.html` contiene horarios y precios estáticos en HTML (excelente para Fase 1), pero `initSchedule()` ejecuta `fetch("../assets/data/clases.json")` y borra el DOM mediante `sched.replaceChildren()` y `pricesCol.replaceChildren()`. Si se actualiza `clases.json` (ej. cambio de tarifas mensuales) sin actualizar el HTML estático ni el JSON-LD de `OfferCatalog`, Google detectará discrepancia entre el HTML inicial, el DOM renderizado y el Schema.org de precios (**riesgo de penalización en Rich Snippets**).
* **Reescritura innecesaria del Layout (`initSharedLayout()`):** En cada carga, `main.js` sobreescribe `header.innerHTML`, `menu.innerHTML` y `footer.innerHTML` aunque ya existen en el HTML estático. Esto desperdicia CPU en el WRS y en dispositivos móviles.
* **Fragmentación léxica en `initSutraLine()`:** El script vacía `el.innerHTML = ""` en cada `[data-sutra-text]` y envuelve cada palabra individual en `<span class="sutra-word" style="opacity: 0.32">`. Aunque Chromium concatena nodos de texto adyacentes, vaciar y reconstruir bloques semánticos en cliente con baja opacidad inicial es subóptimo.

#### Evaluación de Estrategia de Renderizado para GitHub Pages (SSR vs. SSG vs. Prerendering)

| Arquitectura | Viabilidad en GitHub Pages | Costo / Complejidad | Veredicto para ASTAU |
| :--- | :--- | :--- | :--- |
| **SSR (Server-Side Rendering)** | **No viable.** GitHub Pages solo sirve archivos estáticos (CDN Fastly); no ejecuta Node.js en tiempo de petición. | Requiere migrar a Vercel/Cloudflare Workers. | **Descartado** (viola restricción de GitHub Pages). |
| **Prerendering externo (ej. Prerender.io)** | **No viable en GH Pages puro.** Prerender.io exige un proxy reverso (Nginx/Cloudflare Worker) que detecte el `User-Agent` de Googlebot/WhatsApp. GitHub Pages no permite configurar reglas de servidor ni middlewares. | Pago mensual + latencia extra + riesgo de *cloaking* accidental. | **Descartado** (innecesario y no soportado nativamente en GH Pages). |
| **SSG Ligero en Build-Time (GitHub Actions + Node.js)** | **100% Nativo y Óptimo.** Al hacer `git push`, un workflow de GitHub Actions ejecuta un script Node.js (< 150 líneas, sin migrar de HTML/JS plano) que inyecta el dominio real, sincroniza `clases.json` dentro del HTML y JSON-LD, y genera páginas estáticas por práctica. | \$0 USD / mes. Mantiene el código Vanilla HTML/CSS/JS intacto. | **ARQUITECTURA RECOMENDADA** |

#### Reglas de Oro para Garantizar Indexabilidad al 100%:
1. **Sincronización Build-Time (`scripts/build-seo.mjs`):** `assets/data/clases.json` pasa a ser la **única fuente de verdad (Single Source of Truth)**. En cada despliegue por GitHub Actions, el script actualiza automáticamente el HTML de respaldo de `clases/index.html`, los precios del JSON-LD `OfferCatalog`, el `sitemap.xml` (con `<lastmod>`) y reemplaza `DOMINIO-PENDIENTE.example` por el dominio productivo (ej. `https://astauyoga.com.ar`).
2. **Eliminar `initSharedLayout()` destructivo en cliente:** Mover la unificación de `<header>` y `<footer>` al paso de build estático, evitando `innerHTML` masivo en tiempo de ejecución.
3. **Actualizar y blindar `../tools/publicar-dominio.sh` + `robots.txt` productivo:**
   Al auditar `/Users/jchoternasty/Documents/Astau/tools/publicar-dominio.sh`, se detectaron **6 puntos a corregir** antes de ejecutarlo sobre este repositorio:
   - **Ruta objetivo desactualizada (`L19`):** Apunta a `$(dirname "$0")/../web` en vez de `../astau_v1` (fallará o modificará otra carpeta).
   - **Falta generar el archivo `CNAME`:** GitHub Pages necesita un archivo `CNAME` en la raíz del repo con el host sin `https://` (ej. `www.astauyoga.com.ar`), o perderá la vinculación del dominio personalizado en cada push.
   - **Alcance del `find` (`L24`):** Solo procesa `*.html` y `sitemap.xml`. Conviene incluir `assets/js/config.js` (exponiendo `siteUrl`) para que el JS de canónicas/Schema lea siempre el mismo dominio sin hardcodearlo.
   - **Permisos y archivo oculto `.dominio`:** El script tiene permisos `600` (requiere `chmod +x`) y guarda `$WEB/.dominio` dentro del directorio publicable (conviene añadir `.dominio` a `.gitignore` o sacarlo fuera de la raíz servida por GitHub Pages).
   - **No corrige `/equipo/` ni `/astau_v1/`:** Solo sustituye el host `https://DOMINIO-PENDIENTE.example`, por lo que las rutas rotas `/equipo/` en `sitemap.xml` / `astau/index.html` y `/astau_v1/assetscss/...` en `404.html` deben corregirse previamente.
   - **`robots.txt` enriquecido:** Mantener bloqueados los endpoints crudos internos que no aportan como páginas de aterrizaje:

   ```bash
   #!/usr/bin/env bash
   # Versión recomendada de tools/publicar-dominio.sh adaptada a astau_v1 + GitHub Pages
   set -euo pipefail

   if [ $# -ne 1 ] || ! printf '%s' "$1" | grep -Eq '^https://[A-Za-z0-9.-]+$'; then
     echo "Uso: $0 https://www.midominio.com   (con https://, sin barra final)" >&2
     exit 1
   fi

   NUEVO="$1"
   HOST="${NUEVO#https://}"
   WEB="$(cd "$(dirname "$0")/../astau_v1" && pwd)"
   MARCA="$(cd "$(dirname "$0")" && pwd)/.dominio"
   ACTUAL="https://DOMINIO-PENDIENTE.example"
   [ -f "$MARCA" ] && ACTUAL="$(cat "$MARCA")"

   find "$WEB" -type f \( -name '*.html' -o -name 'sitemap.xml' -o -path '*/assets/js/config.js' \) -print0 |
     ACTUAL="$ACTUAL" NUEVO="$NUEVO" xargs -0 perl -pi -e 's/\Q$ENV{ACTUAL}\E/$ENV{NUEVO}/g'

   # Archivo CNAME obligatorio para dominio propio en GitHub Pages
   printf '%s\n' "$HOST" > "$WEB/CNAME"

   cat > "$WEB/robots.txt" <<ROBOTS
   User-agent: *
   Allow: /
   Disallow: /assets/data/
   Disallow: /*?editar-linea*

   Sitemap: $NUEVO/sitemap.xml
   ROBOTS

   printf '%s' "$NUEVO" > "$MARCA"
   echo "Listo. Dominio configurado en astau_v1: $NUEVO (CNAME: $HOST)"
   ```

---

### 1.2. Estructura de URLs, Enrutamiento (History API) y Etiquetas Canónicas

Actualmente ASTAU tiene 3 URLs físicas (`/`, `/clases/`, `/astau/`), pero maneja **estados de vista en cliente** que hoy carecen de enrutamiento limpio:
* Filtros de prácticas en `/clases/` (`?practica=ashtanga#horarios`).
* Pestañas Horarios (`Yoga` vs `Meditación`).
* Fichas biográficas de guías en `/astau/` mediante modales `<dialog>` activados por hash (`#constanza-iselli`).

#### Estrategia Dual de Arquitectura de URLs (Corto y Mediano Plazo)

1. **Corrección inmediata de canónicas y Sitemap (`/astau/`):**
   - Actualizar `sitemap.xml` cambiando `/equipo/` por `/astau/`.
   - Actualizar `astau/index.html` para que `<link rel="canonical">`, `og:url`, `BreadcrumbList` y `@id` de `Person` apunten a `https://astauyoga.com.ar/astau/`.
2. **Enrutamiento Cliente compatible con SEO (`History API`):**
   - **Nunca usar fragmentos `#` para contenido que deba posicionarse por separado**, ya que Googlebot ignora todo lo que sigue al `#` (`window.location.hash` no se envía al servidor ni indexa como URL independiente).
   - Para estados interactivos de filtrado en `/clases/` (chips de prácticas), sincronizar la URL con `history.replaceState()` usando *query params* limpios (`/clases/?practica=yin-yoga#horarios`) para que el usuario pueda compartir el enlace exacto por WhatsApp, **manteniendo la canónica apuntando a la raíz de la vista `/clases/`** para evitar contenido duplicado por parámetros.
   - **Expansión SSG de Alto Impacto Comercial (Fase 3):** Generar rutas estáticas limpias por práctica (`/clases/ashtanga/`, `/clases/yin-yoga/`, `/clases/hatha-yoga/`, `/clases/yoga-terapia/`, `/clases/yoga-embarazo/`, `/clases/yoga-maternidad/`, `/clases/meditacion/`) con su propio `index.html`. Esto multiplica por 7 la huella de captura orgánica para búsquedas de alta intención como *"yoga para embarazadas en Recoleta"* o *"ashtanga mysore Buenos Aires"*.

#### Implementación de Enrutador Ligero con History API + Canónica Reactiva

```javascript
/**
 * Gestor SEO de Rutas y Estado Virtual (Vanilla JS - History API)
 * Sincroniza URL, <link rel="canonical"> y metadatos sin recargar la página.
 */
const AstauRouterSEO = (function () {
  const SITE_ORIGIN = "https://astauyoga.com.ar";

  /**
   * Normaliza el pathname eliminando index.html y asegurando barra final (trailing slash)
   * consistente con la resolución de directorios de GitHub Pages.
   */
  function getCleanCanonicalPath(pathname) {
    let clean = pathname.replace(/\/index\.html$/i, "/");
    if (!clean.endsWith("/") && !/\.[a-z0-9]+$/i.test(clean)) {
      clean += "/";
    }
    return clean;
  }

  /**
   * Actualiza o inyecta <link rel="canonical"> asegurando URL absoluta limpia
   * (sin query params de filtrado ni parámetros UTM de campañas).
   */
  function syncCanonical(customPath) {
    const cleanPath = getCleanCanonicalPath(customPath || window.location.pathname);
    const canonicalUrl = SITE_ORIGIN + cleanPath;

    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonicalUrl);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", canonicalUrl);

    return canonicalUrl;
  }

  /**
   * Actualiza el estado de la URL con History API al filtrar prácticas o abrir vistas
   * sin contaminar el historial de retroceso en filtros rápidos.
   */
  function updateViewState({ practiceFilter, guideSlug, push = false }) {
    const url = new URL(window.location.href);

    if (practiceFilter !== undefined) {
      if (!practiceFilter || practiceFilter === "todas") {
        url.searchParams.delete("practica");
      } else {
        url.searchParams.set("practica", practiceFilter);
      }
    }

    if (guideSlug !== undefined) {
      url.hash = guideSlug ? "#" + guideSlug : "";
    }

    const method = push ? "pushState" : "replaceState";
    window.history[method]({ practiceFilter, guideSlug }, "", url.toString());

    // La canónica SIEMPRE consolida hacia la ruta base limpia sin ?practica= ni ?utm_source=
    syncCanonical(url.pathname);
  }

  return { syncCanonical, updateViewState };
})();
```

> **Nota crítica sobre bots de Redes Sociales (WhatsApp, Instagram, LinkedIn, X):** Los crawlers de previews sociales (`WhatsApp/2.x`, `facebookexternalhit`, `Twitterbot`) **NO ejecutan JavaScript**. Por eso, las etiquetas Open Graph iniciales deben estar escritas estáticamente en el `<head>` de cada archivo `.html` físico (`/index.html`, `/clases/index.html`, `/astau/index.html`). La actualización dinámica por JS sirve para Googlebot (WRS), pestañas del navegador, accesibilidad (lectores de pantalla) y analítica.

---

### 1.3. Optimización de Metaetiquetas Dinámicas en el DOM

Cuando el usuario o un motor con capacidad de renderizado interactúa con sub-estados (ej. filtrar `/clases/?practica=yoga-embarazo` o abrir la biografía de una guía en `/astau/#constanza-iselli`), debemos actualizar de forma reactiva `<title>`, `<meta name="description">`, Open Graph y Twitter Cards:

```javascript
/**
 * Gestor Reactivo de Metaetiquetas en el DOM para Estados / Vistas de ASTAU
 */
const SEO_VIEWS_META = {
  "ashtanga": {
    title: "Clases de Ashtanga Yoga (Estilo Mysore) en Recoleta · ASTAU",
    description: "Práctica de Ashtanga Yoga estilo Mysore en Recoleta, CABA. Grupos reducidos de lunes a viernes por la mañana y tarde con guía personalizada.",
    image: "https://astauyoga.com.ar/assets/img/practica-ashtanga.jpg"
  },
  "yin-yoga": {
    title: "Clases de Yin Yoga en Recoleta · Estiramiento y Calma · ASTAU",
    description: "Clases de Yin Yoga en Recoleta con elementos de sostén (bolsters, bloques). Trabajá tejidos profundos y relajá el sistema nervioso.",
    image: "https://astauyoga.com.ar/assets/img/practica-yin-yoga.jpg"
  },
  "hatha-yoga": {
    title: "Clases de Hatha Yoga en Recoleta, Buenos Aires · ASTAU",
    description: "Práctica consciente de Hatha Yoga en Recoleta. Posturas, respiración y atención plena para todos los niveles en grupos reducidos.",
    image: "https://astauyoga.com.ar/assets/img/practica-hatha-yoga.jpg"
  },
  "yoga-terapia": {
    title: "Yoga Terapia en Recoleta · Movilidad y Rehabilitación · ASTAU",
    description: "Clases de Yoga Terapia en Recoleta ideales para lesiones, patologías o ritmos suaves con acompañamiento personalizado.",
    image: "https://astauyoga.com.ar/assets/img/practica-yoga-terapia.jpg"
  },
  "yoga-embarazo": {
    title: "Yoga para Embarazadas (Prenatal) en Recoleta · ASTAU",
    description: "Clases semipersonalizadas de Yoga Prenatal en Recoleta adaptadas a cada trimestre. Fuerza, alivio y conexión con tu bebé.",
    image: "https://astauyoga.com.ar/assets/img/practica-yoga-embarazo.jpg"
  },
  "yoga-maternidad": {
    title: "Yoga Postnatal con Bebés (Maternidad y Puerperio) en Recoleta · ASTAU",
    description: "Espacio de Yoga y Maternidad en Recoleta para posparto y crianza temprana. Recuperá suelo pélvico y movilidad; bebés bienvenidos.",
    image: "https://astauyoga.com.ar/assets/img/practica-yoga-maternidad.jpg"
  },
  "meditacion": {
    title: "Encuentros de Meditación en Recoleta, Buenos Aires · ASTAU",
    description: "Encuentros grupales de meditación y silencio en Recoleta. Cultivá el hábito de la atención plena y la respiración consciente.",
    image: "https://astauyoga.com.ar/assets/img/practica-meditacion.jpg"
  }
};

function setMetaTag(attrName, attrValue, content) {
  if (!content) return;
  let selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function updateDynamicHeadMeta(viewKey) {
  const meta = SEO_VIEWS_META[viewKey];
  if (!meta) return;

  // 1. Título del documento (pestaña, historial y anuncio de lector de pantalla)
  document.title = meta.title;

  // 2. Meta Description estándar
  setMetaTag("name", "description", meta.description);

  // 3. Open Graph reactivo
  setMetaTag("property", "og:title", meta.title);
  setMetaTag("property", "og:description", meta.description);
  setMetaTag("property", "og:image", meta.image);

  // 4. Twitter / X Cards completas (actualmente faltan twitter:title, description e image en el HTML)
  setMetaTag("name", "twitter:card", "summary_large_image");
  setMetaTag("name", "twitter:title", meta.title);
  setMetaTag("name", "twitter:description", meta.description);
  setMetaTag("name", "twitter:image", meta.image);
}
```

---

## EJE 2: RENDIMIENTO Y EXPERIENCIA DE USUARIO (Core Web Vitals)

Objetivos de percentil 75 (CrUX Mobile & Desktop): **LCP ≤ 2.5 s** (meta ASTAU: **< 1.6 s**), **INP ≤ 200 ms** (meta ASTAU: **< 80 ms**), **CLS ≤ 0.1** (meta ASTAU: **< 0.02**).

### 2.1. Estrategia Específica por Métrica Core Web Vitals

#### A. Optimización de LCP (Largest Contentful Paint)

**Problemas detectados hoy en ASTAU:**
1. En `index.html`, `<link rel="preload" href="assets/img/hero-astau.jpg" as="image">` carece de `fetchpriority="high"`. Al mismo tiempo, `initHeroVideo()` inyecta un `<video preload="auto" autoplay>` que descarga inmediatamente **4.3 MB** (`hero-astau_v3.webm`), saturando el ancho de banda 4G móvil.
2. En `clases/index.html` y `astau/index.html`, los `<video>` del hero están en el HTML sin `<link rel="preload" as="image" fetchpriority="high">` para sus imágenes `poster` (`espacio-astau.jpg` y `equipo-astau.jpg`), y los `<h1>` tienen la clase `.reveal` (`opacity: 0` en CSS hasta que carga `main.js`), bloqueando el pintado del elemento de texto más grande.
3. Las imágenes en `assets/img/` solo están en formato `.jpg` sin variantes **AVIF / WebP** ni `srcset` responsivo.
4. En `.header`, se cargan dos imágenes de logo simultáneamente (`.header__logo-color` y `.header__logo-light`), estando una oculta con `display: none`.

**Plan de Acción LCP:**
1. **Nunca ocultar con `.reveal` (`opacity: 0`) los elementos above-the-fold:** Retirar la clase `reveal` del `<h1>`, `.label` y `.page-head__lead` dentro de `.hero` y `.page-head` en las 3 páginas. El hero debe pintarse en el primer frame del navegador sin esperar a `main.js`.
2. **Priorización estricta del recurso LCP (`fetchpriority`):**
   - En `index.html`: añadir `fetchpriority="high"` también al `<link rel="preload">` y servir imagen moderna con `<picture>` (`imagesrcset` + `imagesizes`).
   - En `clases/index.html` y `astau/index.html`: agregar `<link rel="preload" as="image" href="../assets/img/espacio-astau.webp" fetchpriority="high">` en `<head>` para acelerar el pintado del `poster` del video LCP.
   - Bajar la prioridad (`fetchpriority="low"`) de imágenes inicialmente ocultas sobre el pliegue (ej. el logo secundario `.header__logo-color` cuando `.header--over` está activo, o las fotos dentro de `<dialog class="guide-modal">` cerrados junto con `loading="lazy"`). **Regla estricta:** no combinar `fetchpriority="low"` en imágenes estándar debajo del pliegue que ya usan `loading="lazy"`, para que carguen a prioridad normal al entrar al viewport.
3. **Carga diferida inteligente del Video de Fondo (Post-LCP):**
   - Retrasar la inserción/descarga de los `<source>` del video hero hasta después del evento `load` o `requestIdleCallback` (y omitirlo en conexiones lentas `navigator.connection.effectiveType === '2g' || '3g'` además de `saveData`). Así el póster AVIF/WebP de ~18 KB pinta el LCP en < 800 ms sin competir con 4 MB de video.
   - Limpiar del repositorio los videos huérfanos (`hero-astau-v1.*`, `hero-astau_v2.mp4` de **47 MB**), recodificando los videos activos a 720p/1080p sin pista de audio (si `sound: false`) con CRF 32 en VP9/AV1 (`< 1.5 MB`).

```html
<!-- Patrón óptimo de Hero LCP en index.html -->
<head>
  <link
    rel="preload"
    as="image"
    href="assets/img/hero-astau-1280.avif"
    imagesrcset="assets/img/hero-astau-640.avif 640w, assets/img/hero-astau-1280.avif 1280w, assets/img/hero-astau-1920.avif 1920w"
    imagesizes="100vw"
    type="image/avif"
    fetchpriority="high">
</head>
<!-- En el body (SIN clase .reveal en el H1) -->
<div class="hero__media" data-hero-video>
  <picture>
    <source type="image/avif" srcset="assets/img/hero-astau-640.avif 640w, assets/img/hero-astau-1280.avif 1280w, assets/img/hero-astau-1920.avif 1920w" sizes="100vw">
    <source type="image/webp" srcset="assets/img/hero-astau-640.webp 640w, assets/img/hero-astau-1280.webp 1280w, assets/img/hero-astau-1920.webp 1920w" sizes="100vw">
    <img src="assets/img/hero-astau.jpg" alt="Práctica guiada de yoga en la sala de ASTAU en Recoleta" width="1280" height="720" fetchpriority="high" decoding="sync">
  </picture>
</div>
```

---

#### B. Optimización de INP (Interaction to Next Paint)

**Problemas detectados hoy en `assets/js/main.js`:**
1. **Archivo monolítico (`80 KB` sin minificar):** Todas las páginas parsean y ejecutan las 2.163 líneas de `main.js`, incluyendo `initSutraLine()` (más de 1.000 líneas con editor interactivo incluido) en `/clases/`, donde ni siquiera existe `[data-sutra-section]`, y `renderHorarios()` en `/` y `/astau/`, donde no hay grilla de horarios.
2. **Layout Thrashing en `wheel` no pasivo:** En `initSutraLine()`, el evento `window.addEventListener("wheel", ..., { passive: false })` llama a `getAllStepTargets()` → `getBoundingClientRect()` en **cada tick de rueda del mouse/trackpad**, forzando recálculos síncronos de layout en el hilo principal.
3. **Mutación masiva de DOM por frame:** En `renderProgress(p)`, se actualizan propiedades inline (`style.opacity`, `style.color`, `style.filter`) de cada `<span class="sutra-word">` individualmente en un bucle anidado.

**Plan de Acción INP:**
1. **Code Splitting nativo con ES Modules (`type="module"` + `import()` dinámico):**
   - Dividir `main.js` en módulos cargados bajo demanda según lo que exista en la vista actual:
     - `core.js` (~6 KB: menú mobile, header scroll, tracking delegado).
     - `schedule.js` (cargado solo si existe `.sched-ui` en `/clases/`).
     - `modals.js` (cargado solo si existe `dialog.guide-modal` en `/astau/`).
     - `sutra-line.js` (cargado con `IntersectionObserver` cuando el usuario se acerca a `[data-sutra-section]`).
     - `sutra-editor.js` (cargado **únicamente** si la URL incluye `?editar-linea`).
2. **Ceder el hilo principal en tareas > 50 ms (`scheduler.yield()`):**
   - Al inicializar las palabras de la Línea Sūtra o re-renderizar los 25 turnos de `clases.json` al filtrar horarios, aplicar corte de tareas largas con `scheduler.yield()` y fallback a `setTimeout`:
   ```javascript
   async function yieldToMainThread() {
     if ("scheduler" in window && "yield" in window.scheduler) {
       return await window.scheduler.yield();
     }
     return new Promise((resolve) => setTimeout(resolve, 0));
   }

   async function hydrateSutraBlocksChunked(textEls, hydrateBlockFn) {
     let deadline = performance.now() + 50; // Presupuesto estricto de 50ms para INP
     for (const el of textEls) {
       hydrateBlockFn(el);
       if (performance.now() >= deadline) {
         await yieldToMainThread();
         deadline = performance.now() + 50;
       }
     }
   }
   ```
3. **Eliminar Layout Thrashing y acotar el listener `wheel`:**
   - Cachear las coordenadas `stepTargets` en `rebuildGeometry()` (que ya escucha `ResizeObserver` y `fonts.ready`) en lugar de llamar `getBoundingClientRect()` dentro del evento `wheel`.
   - Adjuntar/activar el listener `{ passive: false }` solo mientras `[data-sutra-section]` esté intersectando el viewport (vía `IntersectionObserver`), liberando el scroll nativo acelerado por GPU en el resto de la página.
4. **Diferir el renderizado de secciones complejas fuera de pantalla (`content-visibility: auto`):**
   - En `/clases/`, las 7 tarjetas de prácticas y la grilla semanal de horarios suman más de 700 nodos DOM debajo del pliegue inicial. Aplicar contención CSS emparejada obligatoriamente con `contain-intrinsic-size`:
   ```css
   /* Solo en bloques debajo del pliegue inicial (NUNCA en .hero ni .page-head) */
   .practice,
   #horarios,
   #abonos {
     content-visibility: auto;
     contain-intrinsic-size: auto 38rem;
   }
   ```
   *(Verificar navegación secuencial con teclado <kbd>Tab</kbd> al cruzar estas secciones).*

---

#### C. Optimización de CLS (Cumulative Layout Shift)

**Plan de Acción CLS:**
1. **Fallback tipográfico métricamente calibrado (`size-adjust`) para `DM Sans`:**
   - Hoy `tokens.css` usa `font-display: swap;` en `dm-sans-latin-wght-normal.woff2` (40 KB). Para evitar el salto de líneas cuando `system-ui` es reemplazada por `DM Sans`, declarar una fuente fallback ajustada:
   ```css
   @font-face {
     font-family: "DM Sans Fallback";
     src: local("Arial"), local("Helvetica Neue");
     size-adjust: 100.8%;
     ascent-override: 98.4%;
     descent-override: 30.8%;
     line-gap-override: 0%;
   }
   :root {
     --font: "DM Sans", "DM Sans Fallback", system-ui, -apple-system, sans-serif;
   }
   ```
   - Además, no precargar la variante cursiva (`dm-sans-latin-wght-italic.woff2`) en `<head>` salvo que esté visible en el primer pliegue, manteniendo un único `<link rel="preload" as="font" crossorigin>` sin `fetchpriority="high"` (las fuentes ya tienen prioridad alta por defecto).
2. **Dimensiones explícitas en `<video>` y contenedores dinámicos:**
   - Añadir `width="1280" height="720"` a las etiquetas `<video>` de `clases/index.html` y `astau/index.html`.
   - Al pre-renderizar `clases.json` en tiempo de build (SSG), eliminar el reemplazo asíncrono en vivo (`sched.replaceChildren()`) al cargar la página, reduciendo el CLS de `#horarios` y `#abonos` a **0.000**.

---

### 2.2. Optimización, Minificación, Compresión y Tree Shaking de CSS y JS

Actualmente se sirven `main.css` (**60 KB**) y `main.js` (**80 KB**) crudos, con bloques enteros de código antiguo comentados.

1. **Pipeline de Build Cero-Fricción en GitHub Actions (`esbuild` + `LightningCSS`):**
   - Mantener los archivos legibles en la rama de desarrollo (`dev`) y configurar `.github/workflows/deploy.yml` para publicar el artefacto optimizado en GitHub Pages:
     - **JavaScript (`esbuild`):** Bundle por ruta + `minify: true` + `treeShaking: true` + `splitting: true` (`format: "esm"`). Reduce los 80 KB a ~14 KB cargados en el inicio.
     - **CSS (`LightningCSS` + `PurgeCSS`):** Elimina reglas de clases comentadas (`.manifesto__*`, `.team-teaser__*`, `.closing__*`, `.faq__*` mientras no estén activas), minifica y extrae el **Critical CSS** (< 8 KB: `:root`, `.header`, `.hero` / `.page-head`) inyectándolo inline en `<style>` dentro del `<head>`, cargando el resto de forma no bloqueante.
     - **Cache Busting:** Generar nombres con hash de contenido (`main.a8f31c.css`, `core.92b10d.js`) para aprovechar caché inmutable en el navegador.
2. **Compresión en GitHub Pages (Gzip / Brotli):**
   - La CDN de GitHub Pages (Fastly) aplica automáticamente **Gzip** (y **Brotli** sobre HTTPS para texto/HTML/CSS/JS/SVG/JSON) siempre que los archivos estén minificados. Un `main.css` limpio y minificado pasará de 60 KB a **~7.5 KB transferidos por red**.

---

## EJE 3: CONTENIDO, SEMÁNTICA Y ACCESIBILIDAD (A11y aplicada al SEO)

### 3.1. Marcado Semántico HTML5 y Jerarquía Estricta de Encabezados (`H1`–`H6`)

#### Auditoría de Encabezados y Contenido Actual

| Página | `<h1>` Actual | Problema SEO / Semántico Detectado | Propuesta Optimizada (Equilibrio Marca + Intención de Búsqueda) |
| :--- | :--- | :--- | :--- |
| **`/` (`index.html`)** | `Una práctica personal que se construye con guía y en comunidad.` | Cero keywords de negocio ni ubicación geográfica en el `<h1>`. Los `<h2>` ("Clases", "La práctica") están ocultos con `.sr-only` y las secciones "El espacio" y "Equipo" están comentadas. | `<p class="label">Estudio de Yoga & Meditación en Recoleta</p>` + `<h1>Yoga y meditación en Recoleta: una práctica personal en comunidad.</h1>` (o integrar la keyword en el `<h1>` visible con subtítulo visual). |
| **`/clases/`** | `Un camino Diferentes prácticas` | El `<h1>` no menciona "Clases de yoga" ni "Recoleta". La sección `<section id="preguntas">` (9 FAQs de altísimo valor SEO long-tail) está comentada. | `<h1>Clases de yoga y meditación en Recoleta</h1>` + `<p class="page-head__lead">Un camino, diferentes prácticas adaptadas a cada etapa.</p>` + **Descomentar `#preguntas`**. |
| **`/astau/`** | `El yoga es un camino de vida.` | Desconexión entre `<title>` ("Equipo · Guías de yoga...") y el contenido real (filosofía de ASTAU + Guías). | Alinear `<title>` a `ASTAU · Nuestro espacio y guías de yoga en Recoleta` y usar `<h1>El espacio ASTAU y nuestras guías de práctica</h1>` (conservando el lema poético como `.quote` / `.lead`). |

#### Reglas Estructurales HTML5 a Corregir:
1. **Jerarquía en `<footer>`:** Actualmente las 3 páginas usan `<h2 class="label">Sala</h2>`, `<h2 class="label">Ubicación</h2>`, `<h2 class="label">Contacto</h2>`, diluyendo el peso semántico de los `<h2>` del `<main>`. Si se mantienen como encabezados de región de pie de página, envolver las direcciones físicas en la etiqueta semántica `<address>` para reforzar el **Local SEO (NAP: Name, Address, Phone)**.
2. **Reactivar Contenido Comentado de Alta Intención:**
   - Descomentar la sección **Preguntas Frecuentes (`#preguntas`)** en `clases/index.html` (responde directamente consultas reales en Google y motores generativos / AI Overviews: *"¿Qué es Ashtanga estilo Mysore?"*, *"¿Cuánto cuestan las clases de yoga en Recoleta?"*, *"¿Puedo ir a yoga con mi bebé?"*).
   - Descomentar la sección **El Espacio (`#espacio-titulo`)** en `index.html` para aportar densidad semántica natural al home (hoy `index.html` tiene menos de 130 palabras visibles fuera del footer).

---

### 3.2. Datos Estructurados Avanzados (Schema.org JSON-LD)

El proyecto ya incluye una buena primera versión de JSON-LD, pero presenta errores críticos (`DOMINIO-PENDIENTE.example`, `/equipo/` roto, falta de coordenadas GPS `GeoCoordinates`, falta de `FAQPage`, y precios manuales propensos a desincronizarse de `clases.json`).

#### A. Grafo Unificado JSON-LD para Estudio de Yoga Local (`index.html` y `clases/index.html`)

```html
<script type="application/ld+json" id="astau-schema-graph">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["SportsActivityLocation", "HealthAndBeautyBusiness"],
      "@id": "https://astauyoga.com.ar/#negocio",
      "name": "ASTAU Yoga Studio",
      "alternateName": "ASTAU",
      "url": "https://astauyoga.com.ar/",
      "description": "Estudio de yoga y meditación en Recoleta, Buenos Aires. Clases en grupos reducidos de Ashtanga estilo Mysore, Yin Yoga, Hatha Yoga, Yoga Terapia, Yoga Prenatal, Yoga Postnatal con bebés y Meditación.",
      "image": [
        "https://astauyoga.com.ar/assets/img/og-astau.jpg",
        "https://astauyoga.com.ar/assets/img/espacio-astau.jpg",
        "https://astauyoga.com.ar/assets/img/practica-ashtanga.jpg"
      ],
      "logo": {
        "@type": "ImageObject",
        "url": "https://astauyoga.com.ar/assets/brand/logo-color.svg"
      },
      "telephone": "+5491137042408",
      "email": "astauyogastudio@gmail.com",
      "priceRange": "$$",
      "currenciesAccepted": "ARS",
      "paymentAccepted": "Transferencia bancaria, Efectivo",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Austria 2272, Piso 1° A",
        "addressLocality": "Recoleta",
        "addressRegion": "Ciudad Autónoma de Buenos Aires",
        "postalCode": "C1425EGH",
        "addressCountry": "AR"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": -34.58879,
        "longitude": -58.40124
      },
      "areaServed": [
        { "@type": "Place", "name": "Recoleta, Buenos Aires" },
        { "@type": "Place", "name": "Barrio Norte, Buenos Aires" },
        { "@type": "Place", "name": "Palermo, Buenos Aires" }
      ],
      "hasMap": "https://maps.app.goo.gl/wTtZTwhwu7xZctVu7",
      "sameAs": [
        "https://www.instagram.com/astau.yogastudio/"
      ],
      "openingHoursSpecification": [
        { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday"], "opens": "08:15", "closes": "20:15" },
        { "@type": "OpeningHoursSpecification", "dayOfWeek": "Thursday", "opens": "11:00", "closes": "20:15" },
        { "@type": "OpeningHoursSpecification", "dayOfWeek": "Friday", "opens": "08:15", "closes": "19:15" },
        { "@type": "OpeningHoursSpecification", "dayOfWeek": "Saturday", "opens": "10:30", "closes": "11:30" }
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://astauyoga.com.ar/#sitio",
      "name": "ASTAU Yoga Studio",
      "url": "https://astauyoga.com.ar/",
      "inLanguage": "es-AR",
      "publisher": { "@id": "https://astauyoga.com.ar/#negocio" }
    }
  ]
}
</script>
```

#### B. Inyección / Sincronización Dinámica de `OfferCatalog` y `FAQPage` desde `clases.json`

Para garantizar que los precios de los abonos en Schema.org jamás queden desactualizados respecto a `assets/data/clases.json`, se debe ejecutar esta función tanto en el script de build (ideal) como en hidratación cliente de respaldo:

```javascript
/**
 * Inyecta o actualiza dinámicamente el catálogo de precios (OfferCatalog) en JSON-LD
 * a partir de los datos vivos de assets/data/clases.json.
 */
function injectDynamicPricingSchema(clasesData) {
  if (!clasesData || !clasesData.abonos) return;

  const parsePriceARS = (str) => String(str).replace(/[^0-9]/g, "");
  const offers = [];

  (clasesData.abonos.yoga || []).forEach((item) => {
    offers.push({
      "@type": "Offer",
      "name": `Abono mensual de Yoga (${item.plan})`,
      "price": parsePriceARS(item.precio),
      "priceCurrency": "ARS",
      "availability": "https://schema.org/InStock",
      "url": "https://astauyoga.com.ar/clases/#abonos",
      "seller": { "@id": "https://astauyoga.com.ar/#negocio" }
    });
  });

  (clasesData.abonos.meditacion || []).forEach((item) => {
    offers.push({
      "@type": "Offer",
      "name": ` Encuentro de Meditación (${item.plan})`,
      "price": parsePriceARS(item.precio),
      "priceCurrency": "ARS",
      "availability": "https://schema.org/InStock",
      "url": "https://astauyoga.com.ar/clases/#abonos",
      "seller": { "@id": "https://astauyoga.com.ar/#negocio" }
    });
  });

  const catalogSchema = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    "@id": "https://astauyoga.com.ar/#negocio",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Abonos mensuales de Yoga y Meditación",
      "itemListElement": offers
    }
  };

  let scriptEl = document.getElementById("astau-dynamic-offers-ld");
  if (!scriptEl) {
    scriptEl = document.createElement("script");
    scriptEl.type = "application/ld+json";
    scriptEl.id = "astau-dynamic-offers-ld";
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(catalogSchema);
}
```

---

### 3.3. Accesibilidad (A11y) Aplicada Directamente al SEO

Google utiliza señales de accesibilidad, anclas semánticas y claridad estructural para entender las relaciones entre entidades:

1. **Reemplazar `<button>` por enlaces `<a href>` rastreables en tarjetas de Guías (`astau/index.html`):**
   - Hoy cada tarjeta usa `<button data-guide-open="modal-constanza-iselli">`. Reemplazar por `<a class="guide-card__btn" href="#constanza-iselli" data-guide-open="modal-constanza-iselli">` interceptando el clic con `event.preventDefault()` para abrir el `<dialog>` y ejecutar `history.pushState(null, "", "#constanza-iselli")`. Así los motores de búsqueda descubren URLs de fragmento limpias alineadas con los `@id` de Schema `Person` (`/astau/#constanza-iselli`), y el usuario puede hacer clic derecho → *"Copiar dirección de enlace"*.
2. **Atributos `alt` descriptivos y dinámicos:**
   - En `index.html`, cambiar `<img src="assets/img/hero-astau.jpg" alt="">` por un `alt` rico y honesto: `alt="Sala luminosa de práctica de yoga en ASTAU Studio, Recoleta"` (mientras que los SVGs decorativos mantienen `aria-hidden="true"`).
   - En `.index__preview` (`index.html`), el script `initIndexPreview()` ya actualiza dinámicamente `img.setAttribute("alt", link.dataset.previewAlt || "")` al hacer hover/focus; asegurarse de inicializar el `alt` de la primera imagen en el HTML o mantener `aria-hidden="true"` consistente si es puramente decorativa junto al enlace textual.
3. **Restaurar semántica de listas en Safari (`role="list"`):**
   - `main.css` declara globalmente `ul, ol { list-style: none; }`. En WebKit/Safari (macOS e iOS), `list-style: none` elimina la semántica de lista del árbol de accesibilidad fuera de `<nav>`. Añadir `role="list"` explícito en `<ol class="index">`, `<ul class="med__slots">`, `<ul class="terms">`, `<ul class="guide__tags">` y los `<ul>` de turnos horarios.
4. **Corregir supresión de foco visible y Skip Link:**
   - Eliminar en `main.css` las reglas `.btn:focus, .btn:active { outline: none; }` y `.menu-toggle:focus { outline-color: none; }` que anulan `:focus-visible` en ciertos estados; estandarizar siempre `:focus-visible` con ratio de contraste ≥ 3:1.
   - Apuntar el enlace `<a class="skip" href="#hero-titulo">` al `<h1>` principal con `tabindex="-1"` (o añadir `tabindex="-1"` a `<main id="contenido">`) para compatibilidad completa con magnificadores de pantalla.
5. **Región `aria-live="polite"` en el filtrador de horarios (`/clases/`):**
   - Al filtrar horarios por práctica (ej. clic en chip `Yin Yoga`), ocultar del orden de tabulación los turnos atenuados (`inert` o `hidden` en vez de solo opacidad `.is-dim`) y anunciar a lectores de pantalla el resultado en un `<p class="sr-only" aria-live="polite" id="horarios-status">`: *"Mostrando 3 horarios disponibles para Yin Yoga"*.
6. **Menú Mobile con `<dialog>` nativo o atributo `inert`:**
   - En `astau/index.html` los modales de guías ya usan `<dialog>` nativo con `.showModal()` (excelente práctica moderna), pero el menú mobile `#menu` sigue siendo un `<div role="dialog" aria-modal="true">` con focus-trap manual. Migrar `#menu` a `<dialog>` nativo o aplicar `inert` a `<main>` y `<footer>` mientras el menú esté abierto para aislar el fondo del árbol de accesibilidad.

---

## EJE 4: PLAN DE IMPLEMENTACIÓN DE MÉTRICAS Y ANALÍTICA

### 4.1. Estrategia de Medición: Google Tag Manager (GTM) + GA4 + `dataLayer`

Aunque `assets/js/main.js` incluye un cargador básico de `gtag.js`, para una arquitectura profesional, escalable y desacoplada del código fuente se recomienda **Google Tag Manager (GTM)** alimentado por una **Capa de Datos (`window.dataLayer`) estandarizada**, junto con **Google Consent Mode v2** (buena práctica internacional y alineada con la Ley 25.326 de Protección de Datos Personales en Argentina).

#### Paso a Paso de Integración en Arquitectura HTML/JS y Estados Virtuales

1. **Inicialización Temprana del `dataLayer` y Consent Mode v2 en `<head>` (No bloqueante):**
   ```html
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){ dataLayer.push(arguments); }

     // Consentimiento por defecto (ajustable con banner ligero si se activan audiencias de Ads)
     gtag("consent", "default", {
       "analytics_storage": "granted",
       "ad_storage": "denied",
       "ad_user_data": "denied",
       "ad_personalization": "denied",
       "wait_for_update": 500
     });

     // Contexto semántico inicial de la página antes de cargar el contenedor GTM
     window.dataLayer.push({
       event: "astau_page_context",
       page_type: document.body ? document.body.dataset.page : "inicio",
       site_environment: location.hostname.includes("github.io") ? "staging" : "production"
     });
   </script>
   <!-- Google Tag Manager (cargado de forma asíncrona) -->
   <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-XXXXXXX"></script>
   ```
   *(Truco de rendimiento CWV: invocar `gtm.js?id=GTM-XXXXXXX` directamente con `<script async>` evita el bloqueo de parser y ahorra el snippet inline clásico).*

2. **Configuración en GA4 / GTM para Navegación MPA + Vistas Virtuales SPA:**
   - **Carga física de rutas (`/`, `/clases/`, `/astau/`):** La etiqueta **Google Tag (`G-XXXXXXXXXX`)** en GTM dispara en el activador `Initialization - All Pages` con `send_page_view: true`.
   - **Cambios de estado virtual sin recarga (`History API` en filtros `?practica=` o apertura de modal `#constanza-iselli`):** Desactivar en GA4 *"Cambios de historial del navegador"* automáticos de Medición Mejorada si generan duplicados con anclas `#contacto`, y en su lugar emitir desde JS un evento explícito y controlado `virtual_page_view` (o eventos de interacción dedicados):

   ```javascript
   /**
    * Capa de Abstracción de Analítica (dataLayer Push Seguro)
    * Reemplaza la función track() actual en assets/js/main.js
    */
   window.AstauAnalytics = (function () {
     window.dataLayer = window.dataLayer || [];

     function pushEvent(eventName, params) {
       try {
         const payload = Object.assign(
           {
             event: eventName,
             page_section: document.body.dataset.page || "desconocida",
             page_path: window.location.pathname + window.location.search,
             timestamp_iso: new Date().toISOString()
           },
           params || {}
         );
         window.dataLayer.push(payload);
       } catch (err) {
         // La analítica jamás debe interrumpir la UX del usuario
       }
     }

     // Escucha cambios de historial (botones Atrás/Adelante en filtros o modales)
     window.addEventListener("popstate", function () {
       pushEvent("virtual_state_change", {
         virtual_url: window.location.pathname + window.location.search + window.location.hash
       });
     });

     return { pushEvent };
   })();
   ```

---

### 4.2. Los 3 Eventos Personalizados Clave (Conversiones e Interacción de Negocio)

Dado que el modelo comercial de ASTAU cierra reservas de clases y venta de abonos mensuales a través de **WhatsApp**, medir únicamente visitas es ciego. Definimos la taxonomía exacta en formato `snake_case` compatible con convenciones nativas de GA4:

#### 1. Conversión Primaria (Key Event): `generate_lead_whatsapp`
Se dispara cada vez que un usuario hace clic en cualquier CTA hacia `wa.me/5491137042408` (ya sea general en header/menu/footer, desde un turno puntual de la grilla de horarios, o desde un plan de abono mensual).
* **Por qué es crítico:** Es el KPI #1 de adquisición de clientes del estudio. Permite atribuir qué canal (SEO orgánico, Google Maps, Instagram), qué práctica y qué franja horaria generan más consultas reales.
* **Estructura exacta del `dataLayer.push()`:**
  ```javascript
  window.AstauAnalytics.pushEvent("generate_lead_whatsapp", {
    cta_location: "horarios",          // "header" | "menu" | "hero" | "horarios" | "meditacion" | "abonos" | "footer"
    practice_slug: "ashtanga",         // "ashtanga" | "yin-yoga" | "hatha-yoga" | "yoga-terapia" | "yoga-embarazo" | "yoga-maternidad" | "meditacion" | "general"
    schedule_day: "lunes",             // "lunes".."sabado" | "no_especificado"
    schedule_time: "08:15",            // "08:15" | "17:00" | "no_especificado"
    guide_name: "Constanza",           // "Constanza" | "Paz" | "Jésica" | "Lucía" | "Melisa" | "no_especificado"
    plan_selected: "no_especificado",  // Ej. "4_clases" | "8_clases" (si clicó desde sección #abonos)
    currency: "ARS",
    value: 88000                       // Valor estimado del lead (ej. ticket promedio abono 4 clases = 88000 ARS, o precio exacto del abono clicado)
  });
  ```
  > **Mejora UX + Conversión recomendada en `/clases/#abonos`:** Hacer que cada fila de precio (`1 clase $38.000`, `4 clases $88.000`, `8 clases $118.000`, etc.) tenga un enlace directo *"Consultar abono"* a WhatsApp con el mensaje pre-armado y su `data-value="88000"`. Así GA4 medirá el **valor económico real del pipeline de leads en ARS**.

#### 2. Interacción de Alta Intención Comercial: `explore_schedule`
Se dispara cuando el usuario filtra la grilla semanal de horarios por disciplina (`.chip[data-filter]`), alterna entre las pestañas `Yoga` y `Meditación`, o pulsa *"Ver horarios de [Práctica]"* (`[data-goto-filter]`).
* **Por qué es crítico:** Revela la **demanda insatisfecha** del estudio. Si 200 personas filtran `yoga-terapia` o `yoga-embarazo` pero pocas hacen clic en `generate_lead_whatsapp`, indica fricción de horarios (ej. necesitan turnos de mañana o noche que hoy no existen).
* **Estructura exacta del `dataLayer.push()`:**
  ```javascript
  window.AstauAnalytics.pushEvent("explore_schedule", {
    interaction_type: "chip_filter",   // "chip_filter" | "tab_switch" | "practice_jump_link"
    practice_slug: "yoga-embarazo",    // Práctica seleccionada o "todas"
    active_tab: "yoga",                // "yoga" | "meditacion"
    visible_slots_count: 2             // Cantidad de turnos disponibles mostrados tras filtrar
  });
  ```

#### 3. Engagement de Consideración y Confianza: `view_studio_content`
Se dispara cuando el usuario: (a) abre el modal biográfico de una guía en `/astau/` (`showModal()`), (b) navega desde el índice interactivo del Home hacia una práctica, (c) visualiza durante ≥ 3 segundos la tabla de precios `#abonos` (medido con `IntersectionObserver`), o (d) hace clic en canales secundarios de confianza (`clic_maps` hacia Google Maps o `clic_instagram`).
* **Por qué es crítico:** Mide el embudo medio (consideración de precios, validación de credenciales de las profesoras y verificación de ubicación física en Recoleta antes de escribir por WhatsApp).
* **Estructura exacta del `dataLayer.push()`:**
  ```javascript
  window.AstauAnalytics.pushEvent("view_studio_content", {
    content_category: "guide_profile", // "guide_profile" | "pricing_table_impression" | "practice_index_click" | "outbound_channel"
    content_id: "constanza-iselli",    // Slug de la guía, práctica, "abonos_mensuales", "google_maps" o "instagram"
    outbound_destination: "none"       // "none" | "maps" | "instagram" | "mailto"
  });
  ```

*(Importante: Registrar en **GA4 → Administrar → Definiciones personalizadas** las dimensiones `cta_location`, `practice_slug`, `schedule_day`, `schedule_time`, `guide_name`, `interaction_type`, `content_category` y `content_id`, y marcar `generate_lead_whatsapp` como **Evento Clave / Conversión**).*

---

### 4.3. Monitoreo de Comportamiento Visual y Errores de JavaScript

#### 1. Mapas de Calor y Grabación de Sesiones: **Microsoft Clarity** (Elegido sobre Hotjar)
* **Por qué elegir Microsoft Clarity para ASTAU:**
  1. **100% Gratuito y sin límites de sesiones** (Hotjar limita severamente el plan gratuito a ~35 sesiones diarias y muestrea datos).
  2. **Integración nativa bidireccional con GA4:** Vincula cada grabación de video con los eventos de GA4, permitiendo filtrar grabaciones de *"usuarios que vieron `#abonos` pero abandonaron sin tocar WhatsApp"*.
  3. **Auditoría real de la Línea Viva Sūtra (`scrollPorPasos`):** En `main.js` existe un sistema personalizado de captura de rueda (`wheel` con `ev.preventDefault()`). Clarity detecta automáticamente **Rage Clicks**, **Dead Clicks** y **Excessive Scrolling**, permitiendo verificar empíricamente si el scroll guiado resulta placentero o frustra a ciertos usuarios en trackpads Windows/macOS.
  4. **Carga diferida desde GTM:** Se inyecta mediante plantilla oficial en GTM disparada en el evento `Window Loaded` para impacto cero en LCP.

#### 2. Monitoreo de Errores de Cliente (RUM / Error Tracking): **Sentry Browser JS (Loader Ultraligero)**
* **Por qué elegir Sentry para ASTAU:**
  1. Aunque es un sitio estático, características críticas dependen de JS: la carga de `clases.json` (`fetch`), la apertura de biografías (`HTMLDialogElement.showModal()` + `commandfor`), la reproducción de videos y los cálculos geométricos SVG (`getPointAtLength`). Si falla en un navegador in-app (como el **WebView interno de Instagram**, de donde vendrá gran parte del tráfico social de `@astau.yogastudio`), el estudio perderá reservas en silencio.
  2. **Plan Developer gratuito** (5.000 errores/mes, sobrado para un estudio local) y **Loader Script asíncrono de ~2.5 KB** que solo descarga el SDK completo si ocurre una excepción real (`onerror` / `unhandledrejection`).
  3. **Integración con captura de fallo de `clases.json`:**
     ```javascript
     // En initSchedule() dentro de main.js: reportar degradación al respaldo HTML
     .catch(function (err) {
       if (window.Sentry) window.Sentry.captureException(err, { tags: { module: "schedule_json" } });
       window.AstauAnalytics.pushEvent("js_fallback_activated", { module: "clases_json" });
       setupScheduleUI(ui);
     });
     ```

---

## EJE 5: ROADMAP DE TRABAJO PRIORIZADO (Entregable de Ejecución)

La hoja de ruta está estructurada en **3 fases ordenadas por impacto en ingresos/indexación vs. esfuerzo técnico**, lista para gestionar como backlog de sprint.

### Fase 1: Prioridad ALTA — Desbloqueo de Indexación, Integridad de URLs y Medición de Leads (Semana 1)

| ID | Tarea Técnica | Archivos Afectados | Esfuerzo Estimado | Criterio de Aceptación (Definition of Done) |
| :--- | :--- | :--- | :--- | :--- |
| **P1-01** | **Adaptar `../tools/publicar-dominio.sh` a `astau_v1`, generar `CNAME` y abrir `robots.txt`** reemplazando `DOMINIO-PENDIENTE.example`. | `../tools/publicar-dominio.sh`, `CNAME`, `robots.txt`, `sitemap.xml`, `*.html`, `assets/js/config.js` | **1.5 h** (Bajo) | El script apunta a `../astau_v1`, tiene `+x`, genera `CNAME` con el host limpio y `robots.txt` devuelve `200 OK` con `Allow: /` y `Sitemap`. Cero ocurrencias de `DOMINIO-PENDIENTE` en HTML/XML/JS. |
| **P1-02** | **Corregir desalineación `/equipo/` → `/astau/`** en canónicas, Open Graph, Sitemap y JSON-LD. | `sitemap.xml`, `astau/index.html` | **1 h** (Bajo) | `sitemap.xml` lista `/`, `/clases/` y `/astau/` (todas `200 OK`). En `astau/index.html`, `<link rel="canonical">`, `og:url`, `BreadcrumbList` y los 5 nodos `Person` apuntan a `/astau/` sin referencias a `/equipo/`. |
| **P1-03** | **Reparar `404.html`** (typo `assetscss/tokens.css`, rutas `/astau_v1/` vs raíz `/` y atributos `data-root`/`data-page`). | `404.html` | **1 h** (Bajo) | Navegar a `/ruta-inexistente` carga estilos `tokens.css` y `main.css` sin errores 404 en DevTools Network, renderiza el logo y todos los links del menú navegan correctamente. |
| **P1-04** | **Desplegar GTM + GA4 + evento clave `generate_lead_whatsapp`** enriquecido con día, horario, guía, ubicación y valor ARS en abonos. | `assets/js/config.js`, `assets/js/main.js`, `*.html`, `clases/index.html` | **4 h** (Medio) | En **GTM Preview** y **GA4 DebugView**, hacer clic en un turno de horarios y en un abono dispara `generate_lead_whatsapp` con todos sus parámetros (`practice_slug`, `schedule_day`, `schedule_time`, `value`, `currency: "ARS"`). |
| **P1-05** | **Alta en Google Search Console + Google Business Profile** (sincronizando NAP exacto: `Austria 2272, 1° A, Recoleta` + UTM en el link web de Maps). | Externo (GSC / GBP) + `index.html` (meta verificación si aplica) | **1.5 h** (Bajo) | Propiedad de dominio verificada vía DNS en Search Console, `sitemap.xml` enviado con estado *"Correcto"* y enlace de Google Maps usando `?utm_source=google&utm_medium=organic&utm_campaign=gbp_recoleta`. |

---

### Fase 2: Prioridad MEDIA — Core Web Vitals, Semántica Local, Schema Dinámico y UX Analytics (Semanas 2–3)

| ID | Tarea Técnica | Archivos Afectados | Esfuerzo Estimado | Criterio de Aceptación (Definition of Done) |
| :--- | :--- | :--- | :--- | :--- |
| **P2-01** | **Optimización de LCP (Imágenes AVIF/WebP + `fetchpriority` + postergación de Video Hero + quitar `.reveal` de `<h1>`).** | `index.html`, `clases/index.html`, `astau/index.html`, `assets/js/main.js`, `assets/img/*`, `assets/video/*` | **5 h** (Medio) | Lighthouse Mobile LCP **< 2.0 s** en las 3 páginas. El `<h1>` es visible desde el ms 0 con JS deshabilitado. Eliminados del repo los videos sin uso (`hero-astau_v2.mp4` de 47 MB) y cada video activo pesa **< 2 MB**. |
| **P2-02** | **Optimización Semántica (`H1`–`H3`), reactivación de `#preguntas` (FAQs) y `#espacio`, e inyección de `GeoCoordinates` + `FAQPage` + `OfferCatalog` sincronizado.** | `index.html`, `clases/index.html`, `astau/index.html`, `scripts/build-seo.mjs` | **4 h** (Medio) | **Google Rich Results Test** valida 0 errores y 0 advertencias críticas en `LocalBusiness`/`SportsActivityLocation`, `BreadcrumbList` y `FAQPage`. Un único `<h1>` descriptivo con keyword geográfica por URL. |
| **P2-03** | **Enrutamiento de estados con `History API` + Metaetiquetas dinámicas + Eventos `explore_schedule` y `view_studio_content`.** | `assets/js/main.js`, `astau/index.html` | **4 h** (Medio) | Filtrar una práctica actualiza `?practica=...` con `replaceState`, actualiza `<title>`/OG y mantiene `<link rel="canonical">` limpia hacia `/clases/`. Las tarjetas de guías usan `<a href="#slug">` rastreables y registran eventos en GA4. |
| **P2-04** | **Auditoría y correcciones de Accesibilidad (A11y):** `role="list"`, `alt` en hero, `:focus-visible`, `aria-live` en filtro de horarios y `inert` en menú mobile. | `assets/css/main.css`, `assets/js/main.js`, `*.html` | **3.5 h** (Medio) | Puntaje **100/100 en Lighthouse Accessibility** y **0 violaciones críticas/serias en axe DevTools** en las 3 vistas, con navegación completa por teclado (<kbd>Tab</kbd>, <kbd>Esc</kbd>, flechas en tabs). |
| **P2-05** | **Integración de Microsoft Clarity y Sentry Browser Loader** vía GTM / diferido post-carga. | Contenedor GTM + `assets/js/main.js` | **2 h** (Bajo) | Clarity registra mapas de calor y sesiones vinculadas a GA4 sin degradar TBT/INP. Sentry recibe un evento de prueba controlado y captura fallos de `fetch("clases.json")`. |

---

### Fase 3: Prioridad BAJA — Escalabilidad Orgánica (SSG por Práctica) y Automatización CI/CD (Semana 4+)

| ID | Tarea Técnica | Archivos Afectados | Esfuerzo Estimado | Criterio de Aceptación (Definition of Done) |
| :--- | :--- | :--- | :--- | :--- |
| **P3-01** | **Desacoplamiento modular JS (`ES Modules` + `scheduler.yield()`) y optimización del listener `wheel` + `content-visibility: auto`.** | `assets/js/*.js`, `assets/css/main.css` | **6 h** (Alto) | **INP < 100 ms** en Chrome DevTools Performance (con CPU throttling 4x) tanto al hacer scroll en la Línea Sūtra como al filtrar horarios repetidamente. Cero tareas largas (*Long Tasks* > 50 ms) en la interacción. |
| **P3-02** | **Pipeline CI/CD en GitHub Actions** (`build-seo.mjs` + `esbuild` + `LightningCSS` + Critical CSS inline + sincronización automática de `clases.json` a HTML). | `.github/workflows/deploy.yml`, `package.json` (solo devDependencies de CI) | **5 h** (Medio) | Cada `push` a `main` pre-renderiza `clases.json` en `clases/index.html`, minifica CSS/JS con reducción de peso > 55% y despliega automáticamente en GitHub Pages en < 60 segundos. |
| **P3-03** | **Generación SSG de 7 Landing Pages Transaccionales por Práctica** (`/clases/ashtanga/`, `/clases/yoga-embarazo/`, `/clases/yin-yoga/`, etc.). | `scripts/build-seo.mjs`, `sitemap.xml`, enlaces en `index.html` y `clases/index.html` | **8 h** (Alto) | Se generan e indexan 7 nuevas URLs estáticas con contenido único, horarios filtrados pre-renderizados, testimonios/guía asociada, `Course`/`SportsEvent` Schema propio y enlace directo en `sitemap.xml`. |
| **P3-04** | **Tablero Ejecutivo en Looker Studio** conectado a GA4 + Google Search Console. | Externo (Looker Studio) | **3 h** (Bajo) | Dashboard mensual automatizado mostrando: Impresiones/Clics por keyword en Recoleta, Tasa de Conversión a WhatsApp por práctica, Demanda por día/franja horaria y Estado de Core Web Vitals. |

---

## Anexo: Checklist Rápido Antes de Publicar Dominio Definitivo

- [ ] Definir dominio final (recomendado `.com.ar` para señal geográfica fuerte de Argentina en Google, o `.com` geolocalizado en Search Console + `hreflang="es-AR"`).
- [ ] Activar **Enforce HTTPS** en *GitHub Repository → Settings → Pages*.
- [ ] Ejecutar reemplazo global de `https://DOMINIO-PENDIENTE.example` y verificar que `og:image` (`assets/img/og-astau.jpg`, 1200×630 px, 32 KB) renderice correctamente en el validador de previews de WhatsApp y Meta Sharing Debugger.
- [ ] Eliminar archivos de video de prueba pesados no referenciados antes de abrir el rastreo público.
