# Vacday — Agencia de turismo

Sitio web institucional de **Vacday**, agencia de turismo integral con base en La Pampa, Argentina. Presenta la agencia, sus servicios, un catálogo de destinos nacionales e internacionales con precios estimados y un formulario de consulta.

Está construido como **sitio estático puro** (HTML, CSS y JavaScript sin frameworks ni proceso de compilación). Se puede abrir directamente en un navegador o publicar en cualquier hosting estático.

---

## Páginas del sitio

| Archivo | Contenido |
| --- | --- |
| `index.html` | Página de inicio: presentación de la agencia, servicios, galería de videos por destino, mapa de ubicación, video institucional, testimonios y llamados a la acción. |
| `destinos.html` | Catálogo de 10 destinos (5 nacionales y 5 internacionales) con filtros y búsqueda, fichas con actividades y recomendaciones, tablas comparativas de paquetes y precios. |
| `contactos.html` | Formulario de consulta o pre-reserva con validación, datos de contacto, pasos de atención, preguntas frecuentes y política de privacidad. |
| `404.html` | Página de error personalizada para enlaces inexistentes. |

---

## Funcionalidades destacadas

### Catálogo de destinos
- **Filtros por tipo** (Todos / Nacionales / Internacionales) y **búsqueda instantánea** por destino, país o actividad, sin distinguir mayúsculas ni tildes.
- Indicador de resultados visible y adaptable a lectores de pantalla: «Mostrando X de 10 destinos».
- Estado vacío con botón para limpiar filtros cuando ninguna ficha coincide.
- Cada destino incluye un desplegable nativo con **«Qué llevar» y «Recomendaciones»**.
- El botón **«Consultar»** lleva al formulario con el destino ya precargado mediante el parámetro `?destino=...`.

### Formulario de contacto
- Validación accesible: mensajes de error por campo, `aria-invalid`, `aria-describedby` y foco en el primer campo con error.
- Fecha mínima igual al día actual y contador de caracteres para comentarios (máximo 1000).
- Campo trampa (*honeypot*) oculto para descartar envíos automatizados de spam.
- Consentimiento obligatorio y aviso de privacidad.
- **No envía datos a un servidor**: valida en el navegador, arma un resumen de la consulta y ofrece abrirlo en el cliente de correo (`mailto:`) o copiarlo al portapapeles.
- El correo alternativo queda disponible si JavaScript está desactivado o si el formulario no puede inicializarse.

### Seguridad y privacidad
- **Política de Seguridad de Contenido (CSP)** restrictiva declarada en cada página y reforzada por cabeceras HTTP (ver más abajo).
- **Sin estilos, scripts ni manejadores inline**: todo el CSS y el JavaScript viven en archivos locales.
- **Contenido externo bajo demanda**: el mapa de Google y el video de YouTube se cargan recién cuando la persona hace clic, mediante un iframe con `sandbox`, URL validada y dominio `youtube-nocookie.com`. Hasta entonces no se realiza ninguna conexión con terceros.
- Todos los enlaces externos se abren en pestaña nueva con `rel="noopener noreferrer"`.
- **Sin cookies, analíticas ni rastreadores.** Las fuentes y los recursos son locales.
- **Caché diferenciada**: HTML sin caché prolongada para reflejar cambios y recursos estáticos (fuentes, imágenes, video y audio) con caché de largo plazo.

### Accesibilidad
- Enlace «Saltar al contenido principal», estructura semántica de encabezados y regiones (`header`, `nav`, `main`, `footer`).
- Menú móvil operable con teclado: al abrirse lleva el foco al primer enlace, mantiene el foco dentro del encabezado mientras está abierto, cierra con `Escape` devolviendo el foco al botón, y también cierra con clic fuera o al elegir un enlace.
- Foco visible en todos los controles, etiquetas asociadas y textos alternativos descriptivos.
- Acordeones y preguntas frecuentes con `<details>` nativo.
- Respeto por `prefers-reduced-motion`: las animaciones de aparición y el desplazamiento suave se desactivan si el sistema pide reducir movimiento.
- **Estilos de impresión**: ocultan controles y secciones interactivas, pasan los fondos oscuros a blanco y expanden automáticamente los desplegables para que el contenido no se pierda al imprimir o guardar como PDF.

### Rendimiento
- Fuentes tipográficas locales en formato WOFF2 con `font-display: swap` y precarga de las principales.
- Imágenes optimizadas y dimensionadas, con carga diferida (`loading="lazy"`) fuera de la primera pantalla.
- Logo e iconos sociales redimensionados al tamaño real de uso en pantalla (con calidad 2x) y precarga de la imagen principal del hero.
- Video y audio con `preload="none"`: no descargan archivos pesados hasta que la persona decide reproducirlos. El video local usa un póster liviano extraído del propio material.
- Animaciones de aparición con `IntersectionObserver`.
- Iconografía mediante sprite SVG único por página: sin peticiones extra ni dependencias externas.

---

## Estructura del proyecto

```text
.
├── index.html               Página de inicio
├── destinos.html            Catálogo y tablas de precios
├── contactos.html           Contacto, formulario y FAQ
├── 404.html                 Página no encontrada
├── css/
│   └── style.css            Hoja de estilos única (sistema de diseño completo)
├── js/
│   └── main.js              Interacciones: menú, filtros, fachadas, formulario
├── fonts/                   Tipografías locales + licencias OFL
├── imagenes/                Fotografías, logo, iconos y favicons optimizados
├── video/                   Video institucional local (MP4)
├── audio/                   Música ambiental local (M4A)
├── _headers                 Cabeceras HTTP para Netlify / Cloudflare Pages
├── .htaccess                Cabeceras y configuración para Apache
├── robots.txt               Directivas para buscadores
├── site.webmanifest         Metadatos de la aplicación web
├── .gitignore               Excluye archivos de sistema, editores, temporales y dependencias
└── .nojekyll                Evita el procesamiento de GitHub Pages (sirve los archivos tal cual)
```

> `imagenes/video-poster.jpg` es el póster del video institucional. Si se reemplaza el video, conviene generar un póster nuevo y actualizar el atributo `poster` en `index.html`.

---

## Cómo verlo localmente

La opción más simple es abrir `index.html` con doble clic. Para probar el comportamiento tal como funcionará publicado (rutas relativas, fuentes, CSP y fachadas), se recomienda levantar un servidor local desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Luego visitar `http://localhost:8000/`.

---

## Cómo publicarlo

El sitio no necesita compilación: basta con subir todos los archivos a un hosting estático o a un servidor con PHP/Apache.

- **Netlify / Cloudflare Pages:** publicar la carpeta del proyecto. Las cabeceras de seguridad se aplican automáticamente desde `_headers`.
- **Apache / hosting compartido:** subir los archivos respetando la estructura. `.htaccess` configura las cabeceras, los tipos MIME, la caché y la página 404 (`/404.html`).
- **GitHub Pages:** funciona directamente, pero no aplica cabeceras personalizadas. La CSP declarada en `<meta>` en cada página sigue activa; para cabeceras completas (incluida `frame-ancestors`) conviene usar un hosting que las soporte o un proxy/CDN.

La página 404 resuelve sus enlaces y recursos desde el elemento `<base>` de `404.html`. Está configurado para `/vacday-travel-PageWeb/404.html` en GitHub Pages. Si publicás el sitio en la raíz de un dominio, usá `/404.html`; si lo publicás en otra subcarpeta, indicá su ruta completa desde la raíz. En Apache, ajustá también `ErrorDocument 404` para que apunte al archivo en esa subcarpeta.

Se recomienda publicar siempre con **HTTPS**: es necesario para el portapapeles moderno y para que HSTS tenga efecto.

### Publicar en GitHub

El repositorio ya incluye `.gitignore` y `.nojekyll`. Antes de subir cambios:

```bash
git status                 # revisar qué se va a incluir
git add .                  # preparar los archivos (respeta .gitignore)
git commit -m "Rediseño del sitio Vacday"
git push origin main
```

Si se publica con **GitHub Pages**, ir a *Settings → Pages*, elegir la rama `main` y la carpeta raíz (`/`). `.nojekyll` evita que GitHub procese el sitio con Jekyll y garantiza que los archivos se sirvan tal cual. Tener en cuenta que GitHub Pages no lee `_headers` ni `.htaccess`: la CSP de `<meta>` sigue activa, pero cabeceras como `frame-ancestors`, HSTS o la caché personalizada solo se aplican en Netlify, Cloudflare Pages o Apache.

> **Tamaño:** el video institucional (11 MB) y el audio ambiental (9,6 MB) son los archivos más pesados, pero están muy por debajo del límite de 100 MB por archivo de GitHub. Si en el futuro se agregan más videos, conviene evaluar Git LFS o alojarlos en un servicio externo.

### Checklist antes de publicar
- Reemplazar el correo académico `gestionestudiantil@unahur.edu.ar` por el correo real de Vacday (HTML y `js/main.js`).
- Reemplazar el teléfono de ejemplo `11 xxxx-xxxx` por un número real.
- Actualizar los enlaces de redes sociales si corresponden a cuentas propias de Vacday.
- Verificar que no se suban archivos `.env`, capturas locales, borradores ni carpetas de editor (el `.gitignore` ya cubre los casos habituales).

---

## Seguridad en detalle

Cada página incluye esta política (resumida):

```text
default-src 'self'; script-src 'self'; style-src 'self';
img-src 'self' data:; font-src 'self'; media-src 'self';
manifest-src 'self';
frame-src https://www.youtube-nocookie.com https://www.google.com;
connect-src 'self'; object-src 'none'; base-uri 'self';
form-action 'none'; upgrade-insecure-requests
```

En `_headers` y `.htaccess` se agrega `frame-ancestors 'none'` (no válido dentro de `<meta>`), junto con:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` para desactivar cámara, micrófono, geolocalización, pagos, sensores y temas de navegación
- `Strict-Transport-Security`
- `Cross-Origin-Opener-Policy: same-origin` y `Cross-Origin-Resource-Policy: same-origin`
- `X-Permitted-Cross-Domain-Policies: none`

### Sobre el formulario
El formulario **no transmite ni almacena información** en el sitio. JavaScript lo habilita una vez inicializado y prepara el texto que la persona decide enviar desde su cliente de correo. La CSP bloquea los envíos HTML nativos. Si se incorpora un servicio de formularios o un backend, habrá que ajustar la política y el flujo según cómo se envíen los mensajes.

### Sobre los embeds
El mapa y el reproductor de YouTube se insertan dinámicamente solo después de un clic, con `sandbox` y `allowfullscreen`. Al activarlos, el navegador se conecta a Google/YouTube y quedan vigentes las políticas de privacidad de esos servicios.

---

## Personalización y mantenimiento

### Datos de contacto
El correo publicado es `gestionestudiantil@unahur.edu.ar` y el teléfono figura como `11 xxxx-xxxx`. Para actualizarlos hay que revisar:

- El pie de página y las secciones de contacto de `index.html`, `destinos.html`, `contactos.html` y `404.html`.
- Los enlaces `mailto:` del aviso alternativo y del panel de resultado en `contactos.html`.
- La constante `CONTACT_EMAIL` al comienzo de `js/main.js`.

Las redes sociales del pie actualmente enlazan a los perfiles de UNAHUR; se pueden reemplazar por las cuentas oficiales de Vacday.

### Precios y destinos
- Los precios se muestran en las tarjetas de `destinos.html` y en las dos tablas de paquetes. Conviene actualizar ambos lugares a la vez.
- Para agregar un destino, duplicar un `<article class="dest-card">` completo y ajustar `id`, `data-tipo` (`nacional` o `internacional`), `data-destino`, textos, imagen, precio y enlace a `contactos.html?destino=...#formulario`. Luego actualizar los contadores de los botones de filtro y el texto de resultados.
- Para quitar un destino, eliminar su tarjeta y la fila correspondiente de la tabla de precios.

### Identidad visual
Los colores, radios, sombras y tipografías se controlan con variables CSS al inicio de `css/style.css` (bloque `:root`). Los fondos de los encabezados interiores se eligen con las clases `.page-hero--destinos` y `.page-hero--contacto`.

### Imágenes
Al reemplazar una foto conviene conservar la proporción y actualizar los atributos `width` y `height` de la etiqueta `<img>` para evitar saltos de maquetación. Los iconos del sitio son SVG definidos en el sprite de cada HTML.

El logo (`logoVacday.png`, 160×131) y los iconos sociales están redimensionados para verse nítidos en pantallas de alta densidad sin cargar archivos innecesariamente grandes. Si se cambia el video institucional, conviene actualizar también `imagenes/video-poster.jpg` y mantener el atributo `preload="none"`.

---

## Correcciones y mejoras respecto de la versión inicial

- **Precios y duraciones unificados** entre las fichas y las tablas (por ejemplo, México quedó en 9 días / 7 noches y EE. UU. como «Nueva York y Orlando»).
- **Corrección de la tabla de Brasil**, que tenía servicios copiados de México; ahora refleja el paquete de 7 días / 6 noches.
- **Tabla nacional organizada en 6 propuestas**: la ficha de Salta y Jujuy mantiene el rango de precios y la tabla detalla Salta y Jujuy por separado.
- **HTML corregido** en la ficha de Japón, que estaba mal cerrado en la versión anterior.
- **Imágenes optimizadas**: reducción drástica de peso (por ejemplo, la foto de Buenos Aires pasó de ~4,5 MB a ~150 KB), conversión de PNG a JPG cuando correspondía, logo e iconos redimensionados y creación de favicon e icono para iOS.
- **Audio ambiental** declarado como `audio/mp4` y con `preload="none"`; video local ajustado a 1280×720.
- **Testimonios y textos revisados** en tildes y redacción, y corrección de la etiqueta «Dirección» por «Correo electrónico».
- **Diseño unificado y responsive** con una única hoja de estilos, accesibilidad mejorada y cabeceras de seguridad.
- **Preparación para GitHub**: `.gitignore` para archivos de sistema, editores, temporales y dependencias; `.nojekyll` para GitHub Pages; guía de publicación y checklist en este README.
- **Accesibilidad del menú móvil**: foco inicial en el primer enlace, foco contenido dentro del encabezado mientras está abierto y retorno al botón con `Escape`.
- **Rendimiento**: logo e iconos sociales redimensionados, precarga de la imagen principal, póster liviano para el video local, `preload="none"` en video y audio, y caché diferenciada para HTML y recursos estáticos.
- **Estilos de impresión** que expanden los desplegables y evitan que las secciones oscuras o las animaciones de aparición oculten contenido al imprimir o guardar como PDF.

---

## Créditos y licencias

- **Tipografías:** *Fraunces* (Undercase Type) y *Plus Jakarta Sans* (Tokotype), ambas bajo SIL Open Font License. Los textos completos de las licencias están en `fonts/OFL-Fraunces.txt` y `fonts/OFL-PlusJakartaSans.txt`.
- **Iconografía:** sprite SVG propio de trazo simple inspirado en el estilo de Lucide (licencia ISC).
- **Videos de YouTube:** pertenecen a sus respectivos autores y se enlazan o incrustan desde sus páginas públicas.
- **Fotografías, video institucional, audio ambiental y marca Vacday:** incorporados al proyecto por la agencia. Antes de un uso comercial o de una redistribución pública, verificá que se cuenten con los derechos correspondientes.
- **Proyecto académico:** Eric Gabriel Castillo · Comisión 6 · Universidad Nacional de Hurlingham (UNAHUR).
