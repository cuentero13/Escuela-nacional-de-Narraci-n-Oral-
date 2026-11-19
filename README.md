# Escuela Nacional de Narración Oral Escénica

Sitio web estático de la **Escuela Nacional de Narración Oral Escénica**, de la
**Fundación Festival Puro Cuento** (Costa Rica).

- **Tecnología:** solo HTML, CSS y JavaScript vanilla. Sin build, sin
  dependencias de compilación, sin librerías. La única dependencia externa es
  Google Fonts (Fraunces + Source Sans 3) por CDN.
- **Para publicar:** copiar el contenido de esta carpeta a cualquier hosting
  estático (GitHub Pages, Netlify, el propio servidor de la Fundación). No
  hay nada que compilar.
- **Para probar en local:** abrir `index.html` en el navegador, o servir la
  carpeta con `python3 -m http.server` y visitar `http://localhost:8000`.

## Logos

- **Logo de la Escuela** (`assets/logo-escuela.svg`, diseño original, SVG):
  un libro abierto del que suben tres ondas de voz, bajo una luna creciente
  y una estrella, dentro de un círculo noche. Paleta del sitio (marrón
  profundo, ámbar, coral, terracotta, crema). El círculo oscuro hace que
  funcione sobre fondos claros y oscuros, pequeño (favicon y cabecera,
  46 px) y grande (hero de la portada, 120 px). La luna creciente adapta el
  icono «moon» de Feather Icons (licencia MIT); el resto del diseño es
  original. Se usa también como favicon del sitio.
- **Logo del Festival Puro Cuento** (`assets/logo-festival-puro-cuento.png`,
  PNG oficial con fondo transparente, 640×438): el logo ilustrado oficial
  del Festival (cielo nocturno, luna, pueblo, «PURO CUENTO» y el lema
  «¡Dejá que te echen el cuento!»). Fuente del archivo:
  `~/workspace/taller-enero-2027/logo-festival.png` (2.182×1.524 px,
  material oficial del taller de enero 2027), optimizado a 640 px de ancho
  para la web. NO se redibujó ni se alteró: solo se recortó el margen
  transparente y se redujo el tamaño. En el sitio desplegado el logo va
  incrustado en base64 en `css/style.css` (clase `.festival-logo-img`),
  porque el despliegue por push_files solo admite archivos de texto UTF-8;
  el PNG en `assets/` es la fuente para futuras actualizaciones (al
  reemplazarlo, regenerar la regla base64). Como tiene texto oscuro, va siempre
  sobre fondo claro: en la cabecera clara y, en el pie oscuro, sobre una
  pastilla clara. **Pendiente:** si la Fundación tiene el original en
  vector (SVG/AI), conviene reemplazar este PNG por esa versión.
- **Ubicación:** ambos logos están en la cabecera de las 11 páginas (el de
  la Escuela como marca principal, a la izquierda; el del Festival como
  respaldo institucional, a la derecha, con el texto «Un proyecto de la
  Fundación Festival Puro Cuento» en escritorio y solo el logo en móvil) y
  en el pie. El logo del Festival enlaza a festivalpurocuento.com.

## Estructura

```
index.html          Inicio: lanzamiento, Solo Cuentos, taller 13 de enero, cifras
escuela.html        La Escuela: qué es, trayectoria, misiones, historia, visión
taller.html         Taller de narración oral escénica (13 de enero de 2027)
solo-cuentos.html   Anuncio del nuevo grupo Solo Cuentos
aprender.html       Contenido curricular: 4 temas con marcos y técnicas verificados + fuentes
recursos.html       Biblioteca: recursos reales + 46 talleres de YouTube + "próximamente"
certificacion.html  Ruta de certificación en 3 niveles
mi-perfil.html      Perfil, progreso, exámenes y prácticas (localStorage)
narradores.html     Directorio de narradores y profesores
consultas.html      Preguntas frecuentes (acordeón)
contacto.html       Contacto, junta directiva y enlaces
css/style.css       Todos los estilos (móvil primero, comentado en español)
js/main.js          Menú móvil, acordeón, aparición al scroll, sonidos,
                    sistema de perfil/exámenes/prácticas (comentado en español)
assets/logo-escuela.svg
                    Logo original de la Escuela (SVG; también es el favicon)
assets/logo-festival-puro-cuento.png
                    Logo oficial del Festival Puro Cuento (PNG, 640 px)
```

## Regla de contenido: no inventar

Todo el contenido del sitio proviene únicamente del brief verificado de la
Fundación. Donde no hay contenido verificado, la sección se presenta como
**«próximamente»** con un llamado a contactar por WhatsApp o correo. Nunca
se fabrican biografías, testimonios, precios, fechas, docentes, egresados
ni acreditaciones.

- **No se nombran docentes del taller** (no está verificado quién lo imparte);
  las consultas sobre facilitadores se dirigen a WhatsApp.
- **No se promete ningún aval externo**: el vínculo con la UCR está en
  gestión y se anunciará solo cuando esté firmado.
- **El certificado oficial lo emite la Fundación** después de verificar el
  progreso y la práctica. Lo que se ve en Mi perfil es el registro de
  avance, no el certificado. El sitio no genera ningún certificado
  descargable ni usa sellos o logotipos de instituciones.

## Fuentes por sección

| Sección | Fuente |
|---|---|
| Datos de la Fundación (cédula jurídica 3-006-829758, domicilio, junta, contactos, lema) | Brief verificado de la Fundación |
| Historia del Festival (2000, 2002, Edgar Ortiz y Fernando Franco, 18 ediciones, XIX «Historias que nos habitan» 13–21 mar 2027, producción desde 2013, marca 2018, fundación 2021, carbono neutro 2022, 15 países en 2024) | Brief verificado + dossier «Memorias de historias que son puro cuento» |
| Cifras 2026 (10.350 presenciales, 7.190 en escuelas, +200.000 Instagram, +250.000 Facebook) | Cifras oficiales 2026 del brief |
| Formación («más de 200 alumnos graduados de manera virtual y más de 1000 de forma presencial… más de 10 años de trayectoria»; 3 cursos; programa de 10 sesiones; autores García Márquez, Monterroso, Pizarnik, Galeano) | festivalpurocuento.com (texto citado en el brief) |
| Cita de Mike («hemos dado muchos talleres de formación…») | Palabras de Mike, cita textual del brief |
| Misión de la Fundación | Texto oficial del brief |
| Misión pedagógica («Promover la narración y el uso de historias para la enseñanza de valores») | Dirección de contenido de Mike |
| Cuatro formatos (talleres presenciales y virtuales, clases sincrónicas y asincrónicas) | Dirección de contenido de Mike |
| Taller 13 de enero (miércoles 13-ene-2027, 10 sesiones, miércoles 19:00 hora CR, 1 h/sesión, 8 virtuales + 2 presenciales, graduación en el Festival 2027, ₡60.000, cupo 10, reservas por WhatsApp) | Brief verificado |
| Solo Cuentos (nuevo grupo, sin más datos) | Brief verificado |
| Visión (primera escuela de narración oral escénica de CR, programa por niveles, docentes formados en la misma escuela, vínculo UCR en gestión) | Brief verificado (presentada como visión, no como promesa) |
| Recursos 1–8 (artículo Día del Libro, Cuentos azules, Cuentos moravianos, Fantasía literaria, Verano entre Cuentos, Juega 2024, dossier Memorias, índice de proyectos) | festivalpurocuento.com y cuentero13.github.io (URLs del brief) |
| Videos embebidos y talleres (Cuentos azules, lista Fantasía literaria, 4 listas de talleres, Verano entre Cuentos; 46 talleres enlazados) | Canal de YouTube «Fundación Festival Puro Cuento» (@fundacionfestivalpurocuento), catálogo completo en `~/workspace/catalogo-youtube-festival-puro-cuento.md` (709 videos, verificado 19-nov-2026) |
| Contenido curricular (4 temas: qué significa una historia, la trama, arquetipos, Rodari y otros escritores) | Dirección de contenido de Mike; contenido verificado con fuentes (ver sección «Fuentes» en aprender.html: Aristóteles, Forster, Freytag, Propp, Field, Campbell, Vogler, Booker, McKee, Truby, Rodari, Garzón Céspedes, Polti, Tobias) |
| Sistema de certificación (3 niveles, requisitos, preguntas de examen) | Brief verificado de la Fundación |
| Narradores y profesores (5 fichas) | Brief verificado de la Fundación |

## Cómo añadir contenido sin rehacer el sitio

### Añadir un recurso (recursos.html)

Cada recurso es un `<li class="resource">` dentro de una lista
`<ul class="resource-list">` de su categoría. Copia un bloque existente y
cambia el título, la URL (en el `<h3>` y en el botón), la descripción de
1–2 líneas y la URL visible:

```html
<li class="resource">
  <h3><a href="URL" target="_blank" rel="noopener">Título del recurso</a></h3>
  <p>Descripción de 1–2 líneas, solo con lo verificado.</p>
  <span class="resource__url">dominio.com/ruta/</span>
  <br>
  <a class="resource__cta" href="URL" target="_blank" rel="noopener">Ver el recurso
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">…</svg>
  </a>
</li>
```

Las categorías actuales son: Artículos, Proyectos y lecturas, Series y
video, Dossier del Festival, Ver y escuchar, Próximamente. Para una
categoría nueva, copia un `<div class="resource-group">` completo.

### Añadir un video (recursos.html, sección «Ver y escuchar»)

Copia un `<article class="video-card">` completo y cambia el título, la
URL del `<iframe>` (formato `https://www.youtube.com/embed/ID`) y la
descripción. Mantén `loading="lazy"` y sin parámetros de autoplay.

### Añadir una pregunta frecuente (consultas.html)

Copia un `<div class="faq-item">` completo, cambia el texto del botón y
del panel, y usa un `id` nuevo (`faq-10`, `faq-11`…) en el panel y en el
`aria-controls` del botón.

### Añadir un narrador (narradores.html)

Copia un `<article class="narrator-card">` completo: iniciales en el
círculo, nombre, rol y solo credenciales verificadas. Variantes de color:
`narrator-card--leaf` y `narrator-card--amber`.

### Añadir una página

1. Copia una página existente (por ejemplo `solo-cuentos.html`).
2. Cambia el `<title>`, la meta descripción y el contenido.
3. Ajusta `aria-current="page"` en la navegación.
4. Añade el enlace en el pie (columna «Enlaces») de todas las páginas.
5. El menú superior tiene 8 secciones como máximo: si la página nueva
   entra al menú, otra debe salir del menú (puede quedarse en el pie).

## Sistema de certificación (js/main.js)

- **Perfil:** nombre, correo y WhatsApp opcional, guardado en
  `localStorage` (clave `eneo_perfil_v1`). Se puede editar y borrar.
- **Exámenes:** 5 preguntas por nivel, una a la vez, con
  retroalimentación inmediata (correcto/incorrecto + respuesta correcta).
  Se aprueba con mínimo 4 de 5. Se guarda el mejor puntaje.
- **Prácticas:** registro autorreportado con fecha y título del cuento
  contado. Nivel 1 exige 1; Nivel 2 exige 3 en total.
- **Nivel 3:** además del examen, registro de una narración para
  evaluación de la Fundación (video o en vivo). La evaluación la hace la
  Fundación, no el sitio.
- **Solicitud de certificado:** al completar un nivel, el botón abre un
  correo prellenado a info@festivalpurocuento.com y ofrece el equivalente
  por WhatsApp (+506 8725 2809), con nombre, nivel, puntajes y prácticas.
  El nivel queda marcado como «certificado solicitado».
- **Sonidos:** acordes cortos y suaves con WebAudio al aprobar un examen
  y al completar un nivel. Solo suenan como respuesta a una acción del
  usuario; nunca hay reproducción automática ni voces sintéticas. Botón
  de silencio en el encabezado, preferencia guardada en `localStorage`
  (clave `eneo_sonido`).

## Accesibilidad y diseño

- Móvil primero; texto de cuerpo mínimo de 17px; botones grandes con
  verbos de acción («Reservar por WhatsApp», «Crear mi perfil»,
  «Hacer el examen»).
- Paleta cálida y vibrante: crema, terracota/coral, ámbar/dorado y
  acento verde hoja. Texto oscuro sobre fondos claros para buen contraste.
- Animaciones suaves (aparición al scroll con IntersectionObserver,
  acordeón animado, elevación en tarjetas, barra de progreso animada),
  desactivadas con `prefers-reduced-motion`.
- Sin fotos de personas: decoración solo con CSS y SVG. Sin emojis en la
  interfaz: iconos SVG inline.

## Mejoras propuestas

Ideas para ir mejorando el sitio, no promesas:

- Más videos del canal de YouTube en la sección «Ver y escuchar».
- Biblioteca de cuentos cortos con textos completos.
- Foro o comunidad de alumnos.
- Versión en inglés y portugués.

¿Tienes una idea o sugerencia para la Escuela? Escríbenos a
info@festivalpurocuento.com o por WhatsApp al +506 8725 2809.
