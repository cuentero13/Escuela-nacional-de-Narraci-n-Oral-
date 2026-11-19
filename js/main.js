/* ==========================================================================
   Escuela Nacional de Narración Oral Escénica
   JavaScript vanilla, sin librerías. Comentarios en español por bloque.

   Contenido:
   1. Menú móvil
   2. Acordeón de preguntas frecuentes (animado con CSS)
   3. Animación de aparición al hacer scroll (IntersectionObserver)
   4. Sonidos de interfaz con WebAudio (sin archivos de audio)
   5. Sistema de certificación: perfil, exámenes y prácticas (localStorage)
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------
     Utilidades para localStorage (con protección si el navegador
     lo bloquea: en ese caso todo sigue funcionando en memoria).
     ------------------------------------------------------------------ */
  var memoryStore = {};
  function storeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return memoryStore[key] || null;
    }
  }
  function storeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      memoryStore[key] = value;
    }
  }
  function storeRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      delete memoryStore[key];
    }
  }

  /* Prefiere menos movimiento si el sistema lo pide: se respeta en
     CSS y aquí se desactiva la animación de aparición al scroll. */
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ==================================================================
     1. MENÚ MÓVIL
     ================================================================== */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-main-nav]");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      toggle.querySelector("[data-nav-label]").textContent = isOpen
        ? "Cerrar"
        : "Menú";
    });

    // Cerrar el menú al elegir una opción (vista móvil).
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.querySelector("[data-nav-label]").textContent = "Menú";
      }
    });
  }

  /* ==================================================================
     2. ACORDEÓN DE PREGUNTAS FRECUENTES
     La animación de altura vive en CSS (grid-template-rows); aquí
     solo se alterna la clase y el estado aria-expanded.
     ================================================================== */
  var faqButtons = document.querySelectorAll("[data-faq-button]");

  faqButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.closest("[data-faq-item]");
      if (!item) return;
      var isOpen = item.classList.toggle("is-open");
      button.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  });

  /* ==================================================================
     3. APARICIÓN AL HACER SCROLL
     Se marcan tarjetas y bloques con .reveal; cuando entran en
     pantalla, IntersectionObserver añade .is-visible y CSS anima
     la entrada. Sin JS, el contenido queda visible sin más.
     ================================================================== */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealTargets = document.querySelectorAll(
      ".card, .stat, .resource, .fact, .timeline li, .cta-band, " +
        ".enroll, .level-card, .narrator-card, .video-card, .quote"
    );
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach(function (el) {
      el.classList.add("reveal");
      observer.observe(el);
    });
  }

  /* ==================================================================
     4. SONIDOS DE INTERFAZ CON WEBAUDIO
     Sin archivos de audio: acordes cortos y suaves sintetizados.
     Solo suenan como respuesta a una acción del usuario (aprobar un
     examen, completar un nivel). Nunca hay reproducción automática
     ni voces sintéticas. La preferencia se guarda en localStorage.
     ================================================================== */
  var SOUND_KEY = "eneo_sonido"; // "on" | "off"
  var soundOn = storeGet(SOUND_KEY) !== "off";
  var audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      var Ctor =
        window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  // Toca una nota suave (onda seno, ataque y caída lentos).
  function playNote(ctx, freq, startAt, duration) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.12, startAt + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.05);
  }

  // Acorde corto y suave (do-mi-sol): al aprobar un examen.
  function playPassSound() {
    if (!soundOn) return;
    var ctx = getAudioCtx();
    if (!ctx) return;
    var t = ctx.currentTime;
    playNote(ctx, 523.25, t, 0.7); // do5
    playNote(ctx, 659.25, t + 0.1, 0.7); // mi5
    playNote(ctx, 783.99, t + 0.2, 0.9); // sol5
  }

  // Acorde más amplio (do-mi-sol-do): al completar un nivel.
  function playLevelSound() {
    if (!soundOn) return;
    var ctx = getAudioCtx();
    if (!ctx) return;
    var t = ctx.currentTime;
    playNote(ctx, 523.25, t, 0.9);
    playNote(ctx, 659.25, t + 0.12, 0.9);
    playNote(ctx, 783.99, t + 0.24, 0.9);
    playNote(ctx, 1046.5, t + 0.36, 1.2); // do6
  }

  // Botón de silencio del encabezado.
  var soundToggle = document.getElementById("sound-toggle");
  var soundLabel = document.getElementById("sound-label");
  function renderSoundToggle() {
    if (!soundToggle) return;
    soundToggle.setAttribute("aria-pressed", soundOn ? "true" : "false");
    if (soundLabel) {
      soundLabel.textContent = soundOn
        ? "Sonido: activado"
        : "Sonido: desactivado";
    }
  }
  if (soundToggle) {
    renderSoundToggle();
    soundToggle.addEventListener("click", function () {
      soundOn = !soundOn;
      storeSet(SOUND_KEY, soundOn ? "on" : "off");
      renderSoundToggle();
    });
  }

  /* ==================================================================
     5. SISTEMA DE CERTIFICACIÓN (solo en mi-perfil.html y
     certificacion.html). Todo se guarda en localStorage, en este
     navegador. El certificado oficial lo emite la Fundación después
     de verificar el progreso: lo que se ve aquí es el registro de
     avance, no el certificado.
     ================================================================== */

  var PROFILE_KEY = "eneo_perfil_v1";
  var PASS_SCORE = 4; // mínimo 4 de 5 respuestas correctas

  // Niveles: nombre y requisitos (para el cálculo de avance).
  var LEVELS = {
    1: { name: "Estudiante", practicesRequired: 1 },
    2: { name: "Amateur", practicesRequired: 3 },
    3: { name: "Narrador Experto", practicesRequired: 3 }
  };

  /* ---- Preguntas de los exámenes (contenido verificado) ----
     Cada pregunta: texto, opciones (la primera es la correcta;
     se mezclan al mostrar) y explicación breve. */
  var EXAMS = {
    1: [
      {
        q: "Según Aristóteles en la Poética, ¿qué es la trama (mythos)?",
        options: [
          "La composición de los hechos, un todo con principio, medio y fin",
          "El orden cronológico de los hechos",
          "La lista de personajes",
          "El lugar donde ocurre la historia"
        ]
      },
      {
        q: "Según E. M. Forster, ¿qué diferencia una trama de una historia?",
        options: [
          "La trama pone el énfasis en la causalidad («murió de pena»); la historia solo en la secuencia temporal",
          "La trama es más larga",
          "La historia no tiene personajes",
          "No hay diferencia"
        ]
      },
      {
        q: "Rodari, binomio fantástico: ¿qué se hace?",
        options: [
          "Elegir dos palabras lejanas al azar y ponerlas en relación para construir una historia",
          "Elegir dos cuentos y contarlos seguidos",
          "Repetir una palabra hasta rimar",
          "Escribir el cuento dos veces"
        ]
      },
      {
        q: "Rodari, hipótesis fantástica: ¿cómo se formula?",
        options: [
          "Con la pregunta «¿qué pasaría si…?» uniendo un sujeto y un predicado al azar",
          "Con una moraleja al final",
          "Con un sueño del protagonista",
          "Con un trabalenguas"
        ]
      },
      {
        q: "Pirámide de Freytag: ¿cuáles son sus cinco partes?",
        options: [
          "Exposición, acción ascendente, clímax, acción descendente y desenlace",
          "Inicio, nudo, desenlace, moraleja y título",
          "Llamada, prueba, regreso, premio y boda",
          "Prólogo, acto, escena, diálogo y coro"
        ]
      }
    ],
    2: [
      {
        q: "¿Cuál NO es una de las siete tramas básicas de Christopher Booker?",
        options: [
          "El misterio",
          "La búsqueda",
          "De la pobreza a la riqueza",
          "Renacimiento"
        ]
      },
      {
        q: "¿Cuántas etapas tiene la adaptación del viaje del héroe de Christopher Vogler?",
        options: ["12", "7", "17", "5"]
      },
      {
        q: "¿El antagonista tiene que ser un villano malvado?",
        options: [
          "No; es el personaje o fuerza cuyos objetivos se oponen a los del protagonista",
          "Sí, siempre",
          "Solo en tragedias",
          "Solo si es humano"
        ]
      },
      {
        q: "Rodari, ensalada de cuentos: ¿qué se mezcla?",
        options: [
          "Personajes, lugares y acontecimientos de distintos cuentos",
          "Solo los finales",
          "Solo los títulos",
          "Solo los nombres de los autores"
        ]
      },
      {
        q: "Syd Field, estructura en tres actos: ¿qué une los actos?",
        options: [
          "Dos puntos de giro",
          "Un narrador",
          "Un coro",
          "Un prólogo"
        ]
      }
    ],
    3: [
      {
        q: "Vladimir Propp: ¿cuántas funciones identificó en el cuento maravilloso?",
        options: ["31", "7", "12", "20"]
      },
      {
        q: "Robert McKee: ¿qué debe hacer cada escena?",
        options: [
          "Girar: cambiar la realidad del personaje de positivo a negativo o viceversa",
          "Durar exactamente 3 minutos",
          "Terminar con una risa",
          "Presentar un personaje nuevo"
        ]
      },
      {
        q: "John Truby: ¿de qué crece la trama según su método?",
        options: [
          "De la debilidad moral y psicológica del protagonista",
          "De la escenografía",
          "Del número de personajes",
          "De la época histórica"
        ]
      },
      {
        q: "Francisco Garzón Céspedes: ¿qué creó a partir de 1975?",
        options: [
          "El concepto y movimiento de la narración oral escénica",
          "El Festival Puro Cuento",
          "La Cuentoterapia",
          "El teatro del absurdo"
        ]
      },
      {
        q: "Para el Nivel 3, además del examen, ¿qué evalúa la Fundación?",
        options: [
          "Una narración real (video o en vivo) del candidato",
          "Un examen escrito de 100 preguntas",
          "La asistencia a 50 festivales",
          "Un pago adicional"
        ]
      }
    ]
  };

  /* ---- Estado guardado ----
     {
       profile: { nombre, correo, whatsapp } | null,
       exams: { 1: { score, date }, ... },
       practices: [ { date, title } ],
       narration: { type: "video"|"en vivo", detail, date } | null,
       requested: { 1: true, ... }   // certificado solicitado
     } */
  function loadState() {
    try {
      var raw = storeGet(PROFILE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      return data;
    } catch (e) {
      return null;
    }
  }
  function defaultState() {
    return {
      profile: null,
      exams: {},
      practices: [],
      narration: null,
      requested: {}
    };
  }
  function saveState(state) {
    storeSet(PROFILE_KEY, JSON.stringify(state));
  }

  var state = loadState() || defaultState();

  /* ---- Reglas de avance por nivel ---- */
  function examPassed(level) {
    var e = state.exams[level];
    return !!(e && e.score >= PASS_SCORE);
  }
  function practicesCount() {
    return state.practices.length;
  }
  function levelRequirements(level) {
    // Devuelve la lista de requisitos con su estado (cumplido o no).
    var reqs = [];
    reqs.push({
      label: "Crear tu perfil",
      done: !!state.profile
    });
    if (level >= 2) {
      reqs.push({
        label: "Completar el Nivel " + (level - 1),
        done: isLevelComplete(level - 1)
      });
    }
    reqs.push({
      label:
        "Aprobar el examen de Nivel " +
        level +
        " (mínimo 4 de 5)",
      done: examPassed(level)
    });
    reqs.push({
      label:
        "Registrar " +
        LEVELS[level].practicesRequired +
        " práctica(s) de narración (" +
        practicesCount() +
        " registrada(s))",
      done: practicesCount() >= LEVELS[level].practicesRequired
    });
    if (level === 3) {
      reqs.push({
        label: "Enviar una narración para evaluación de la Fundación (video o en vivo)",
        done: !!state.narration
      });
    }
    return reqs;
  }
  function isLevelComplete(level) {
    return levelRequirements(level).every(function (r) {
      return r.done;
    });
  }
  function levelProgress(level) {
    var reqs = levelRequirements(level);
    var done = reqs.filter(function (r) {
      return r.done;
    }).length;
    return Math.round((done / reqs.length) * 100);
  }
  function levelStatus(level) {
    if (state.requested[level]) return "requested";
    if (isLevelComplete(level)) return "done";
    return "progress";
  }
  function statusLabel(status) {
    if (status === "done") return "Completado";
    if (status === "requested") return "Certificado solicitado";
    return "En curso";
  }

  /* ---- Mezcla de opciones (Fisher-Yates) ---- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---- Render principal de Mi perfil ---- */
  var profileRoot = document.getElementById("perfil-root");
  var progressRoot = document.getElementById("progreso-root");

  // Recuerda qué niveles estaban completos, para sonar al completar uno nuevo.
  var completedBefore = { 1: false, 2: false, 3: false };
  function snapshotCompleted() {
    [1, 2, 3].forEach(function (l) {
      completedBefore[l] = isLevelComplete(l);
    });
  }
  snapshotCompleted();

  function checkNewCompletions() {
    [1, 2, 3].forEach(function (l) {
      if (isLevelComplete(l) && !completedBefore[l]) {
        playLevelSound();
      }
      completedBefore[l] = isLevelComplete(l);
    });
  }

  function renderProfile() {
    if (!profileRoot) return;
    if (!state.profile) {
      profileRoot.innerHTML =
        '<p>Para empezar tu ruta de certificación, crea tu perfil. Tu progreso se guarda en este navegador.</p>' +
        '<form class="form" id="perfil-form" novalidate>' +
        '<div><label for="f-nombre">Nombre completo</label>' +
        '<input id="f-nombre" name="nombre" type="text" required autocomplete="name" placeholder="Tu nombre completo"></div>' +
        '<div><label for="f-correo">Correo electrónico</label>' +
        '<input id="f-correo" name="correo" type="email" required autocomplete="email" placeholder="tu@correo.com"></div>' +
        '<div><label for="f-whatsapp">WhatsApp (opcional)</label>' +
        '<input id="f-whatsapp" name="whatsapp" type="tel" autocomplete="tel" placeholder="+506 …">' +
        '<p class="form__hint">Solo si quieres que la Fundación te contacte por WhatsApp.</p></div>' +
        '<div class="form__actions"><button class="btn btn--primary" type="submit">Crear mi perfil</button></div>' +
        "</form>";
      var form = document.getElementById("perfil-form");
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var nombre = document.getElementById("f-nombre").value.trim();
        var correo = document.getElementById("f-correo").value.trim();
        var whatsapp = document
          .getElementById("f-whatsapp")
          .value.trim();
        if (!nombre || !correo) {
          alert("Escribe tu nombre completo y tu correo electrónico.");
          return;
        }
        state.profile = { nombre: nombre, correo: correo, whatsapp: whatsapp };
        saveState(state);
        renderAll();
      });
      return;
    }

    // Perfil existente: mostrar, con editar y borrar.
    var p = state.profile;
    profileRoot.innerHTML =
      '<dl class="facts" style="margin-top:0">' +
      '<div class="fact"><div><dt>Nombre</dt><dd>' +
      escapeHtml(p.nombre) +
      "</dd></div></div>" +
      '<div class="fact"><div><dt>Correo</dt><dd>' +
      escapeHtml(p.correo) +
      "</dd></div></div>" +
      '<div class="fact"><div><dt>WhatsApp</dt><dd>' +
      (p.whatsapp ? escapeHtml(p.whatsapp) : "No indicado") +
      "</dd></div></div></dl>" +
      '<div class="btn-row">' +
      '<button class="btn btn--outline" type="button" id="perfil-editar">Editar mi perfil</button>' +
      '<button class="btn btn--outline" type="button" id="perfil-borrar">Borrar mis datos</button>' +
      "</div>" +
      '<p style="margin-top:1rem;font-size:.95rem;color:var(--muted)">Borrar tus datos elimina tu perfil, tus exámenes y tus prácticas de este navegador. Esta acción no se puede deshacer.</p>';

    document
      .getElementById("perfil-editar")
      .addEventListener("click", function () {
        var nombre = p.nombre;
        var correo = p.correo;
        var whatsapp = p.whatsapp || "";
        profileRoot.innerHTML =
          '<form class="form" id="perfil-form" novalidate>' +
          '<div><label for="f-nombre">Nombre completo</label>' +
          '<input id="f-nombre" name="nombre" type="text" required value="' +
          escapeHtml(nombre) +
          '"></div>' +
          '<div><label for="f-correo">Correo electrónico</label>' +
          '<input id="f-correo" name="correo" type="email" required value="' +
          escapeHtml(correo) +
          '"></div>' +
          '<div><label for="f-whatsapp">WhatsApp (opcional)</label>' +
          '<input id="f-whatsapp" name="whatsapp" type="tel" value="' +
          escapeHtml(whatsapp) +
          '"></div>' +
          '<div class="form__actions">' +
          '<button class="btn btn--primary" type="submit">Guardar cambios</button>' +
          '<button class="btn btn--outline" type="button" id="perfil-cancelar">Cancelar</button>' +
          "</div></form>";
        document
          .getElementById("perfil-cancelar")
          .addEventListener("click", renderProfile);
        document
          .getElementById("perfil-form")
          .addEventListener("submit", function (ev) {
            ev.preventDefault();
            var n = document.getElementById("f-nombre").value.trim();
            var c = document.getElementById("f-correo").value.trim();
            var w = document.getElementById("f-whatsapp").value.trim();
            if (!n || !c) {
              alert("Escribe tu nombre completo y tu correo electrónico.");
              return;
            }
            state.profile = { nombre: n, correo: c, whatsapp: w };
            saveState(state);
            renderAll();
          });
      });

    document
      .getElementById("perfil-borrar")
      .addEventListener("click", function () {
        if (
          confirm(
            "¿Seguro que quieres borrar todos tus datos de este navegador (perfil, exámenes y prácticas)?"
          )
        ) {
          state = defaultState();
          storeRemove(PROFILE_KEY);
          snapshotCompleted();
          renderAll();
        }
      });
  }

  /* ---- Render del progreso por nivel ---- */
  function renderProgress() {
    if (!progressRoot) return;
    var html = "";
    [1, 2, 3].forEach(function (level) {
      var reqs = levelRequirements(level);
      var pct = levelProgress(level);
      var status = levelStatus(level);
      var statusClass =
        status === "done"
          ? "level-status level-status--done"
          : status === "requested"
            ? "level-status level-status--requested"
            : "level-status";
      var exam = state.exams[level];
      var examLine = exam
        ? "Examen: " + exam.score + " de 5 (" + (examPassed(level) ? "aprobado" : "no aprobado") + ")"
        : "Examen: aún no presentado";
      var canTakeExam = !!state.profile && (level === 1 || isLevelComplete(level - 1));
      var examHint = !state.profile
        ? "Crea tu perfil para hacer el examen."
        : level > 1 && !isLevelComplete(level - 1)
          ? "Completa primero el Nivel " + (level - 1) + "."
          : "";

      html +=
        '<article class="level-card level-card--' + level + '" id="nivel-' + level + '">' +
        '<span class="level-card__number">Nivel ' + level + "</span>" +
        "<h3>" + LEVELS[level].name + "</h3>" +
        '<span class="' + statusClass + '">' + statusLabel(status) + "</span>" +
        '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Avance del Nivel ' + level + '">' +
        '<div class="progress__label"><span>Avance</span><span>' + pct + "%</span></div>" +
        '<div class="progress__track"><div class="progress__bar' + (level === 3 ? " progress__bar--leaf" : "") + '" style="width:' + pct + '%"></div></div>' +
        "</div>" +
        "<ul>" +
        reqs
          .map(function (r) {
            return "<li><strong>" + (r.done ? "Cumplido:" : "Pendiente:") + "</strong> " + escapeHtml(r.label) + "</li>";
          })
          .join("") +
        "</ul>" +
        '<p style="margin-top:.8rem"><strong>' + examLine + "</strong></p>" +
        '<div class="btn-row">' +
        '<button class="btn btn--primary" type="button" data-exam="' + level + '"' + (canTakeExam ? "" : " disabled") + ">Hacer el examen</button>" +
        "</div>" +
        (examHint ? '<p style="margin-top:.6rem;font-size:.95rem;color:var(--muted)">' + examHint + "</p>" : "");

      // Solicitud de certificado al completar el nivel.
      if (status === "done") {
        html +=
          '<div class="btn-row" style="margin-top:1rem">' +
          '<button class="btn btn--leaf" type="button" data-request="' + level + '">Solicitar mi certificado a la Fundación</button>' +
          "</div>" +
          '<p style="margin-top:.6rem;font-size:.95rem;color:var(--muted)">Te abriremos un correo o un WhatsApp prellenado con tu nombre, el nivel completado, tus puntajes y tus prácticas registradas.</p>';
      }
      if (status === "requested") {
        html +=
          '<p style="margin-top:1rem">Ya solicitaste el certificado de este nivel. La Fundación lo emite después de verificar tu progreso y tu práctica.</p>';
      }
      html += "</article>";
    });
    progressRoot.innerHTML = html;

    // Botones de examen.
    progressRoot.querySelectorAll("[data-exam]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        startExam(parseInt(btn.getAttribute("data-exam"), 10));
      });
    });
    // Botones de solicitud de certificado.
    progressRoot.querySelectorAll("[data-request]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        requestCertificate(parseInt(btn.getAttribute("data-request"), 10));
      });
    });
  }

  /* ---- Prácticas registradas ---- */
  var practicesRoot = document.getElementById("practicas-root");
  function renderPractices() {
    if (!practicesRoot) return;
    var list =
      state.practices.length === 0
        ? "<p>Aún no has registrado prácticas. Cada práctica es contar un cuento: regístrala aquí con la fecha y el título del cuento contado.</p>"
        : '<ul class="practice-list">' +
          state.practices
            .map(function (pr) {
              return (
                '<li><span class="practice-list__title">' +
                escapeHtml(pr.title) +
                '</span><span class="practice-list__date">' +
                escapeHtml(pr.date) +
                "</span></li>"
              );
            })
            .join("") +
          "</ul>";
    practicesRoot.innerHTML =
      list +
      '<form class="form form--two" id="practica-form" style="margin-top:1.2rem">' +
      '<div><label for="pr-fecha">Fecha en que contaste</label>' +
      '<input id="pr-fecha" type="date" required></div>' +
      '<div><label for="pr-titulo">Título del cuento contado</label>' +
      '<input id="pr-titulo" type="text" required maxlength="120" placeholder="Ej.: El cuento que conté"></div>' +
      '<div class="form__actions"><button class="btn btn--leaf" type="submit">Registrar práctica</button></div>' +
      "</form>" +
      '<p style="margin-top:.8rem;font-size:.95rem;color:var(--muted)">Las prácticas son autorreportadas: la Fundación verifica tu práctica al emitir el certificado.</p>';

    document
      .getElementById("practica-form")
      .addEventListener("submit", function (ev) {
        ev.preventDefault();
        var date = document.getElementById("pr-fecha").value;
        var title = document.getElementById("pr-titulo").value.trim();
        if (!date || !title) {
          alert("Escribe la fecha y el título del cuento contado.");
          return;
        }
        state.practices.push({ date: date, title: title });
        saveState(state);
        checkNewCompletions();
        renderAll();
      });
  }

  /* ---- Narración para el Nivel 3 ---- */
  var narrationRoot = document.getElementById("narracion-root");
  function renderNarration() {
    if (!narrationRoot) return;
    if (state.narration) {
      narrationRoot.innerHTML =
        "<p><strong>Ya registraste tu narración para evaluación.</strong></p>" +
        "<p>Tipo: " +
        escapeHtml(state.narration.type) +
        "<br>Detalle: " +
        escapeHtml(state.narration.detail) +
        "<br>Fecha de registro: " +
        escapeHtml(state.narration.date) +
        "</p>" +
        "<p>La evaluación la hace la Fundación, no el sitio. Si necesitas cambiar el registro, escríbenos por WhatsApp o correo.</p>";
      return;
    }
    narrationRoot.innerHTML =
      "<p>Para el Nivel 3, además del examen, la Fundación evalúa una narración real tuya (video o en vivo). Registra aquí cómo la enviaste o cómo la presentarás; la evaluación la hace la Fundación.</p>" +
      '<form class="form" id="narracion-form">' +
      '<div><label for="nr-tipo">Tipo de narración</label>' +
      '<select id="nr-tipo" required><option value="">Elige una opción</option>' +
      '<option value="video">Video</option><option value="en vivo">En vivo</option></select></div>' +
      '<div><label for="nr-detalle">Enlace del video o detalle de la presentación en vivo</label>' +
      '<input id="nr-detalle" type="text" required maxlength="300" placeholder="Enlace del video o lugar y fecha de la presentación">' +
      '<p class="form__hint">Si es un video, pega el enlace. Si es en vivo, indica dónde y cuándo la presentarás.</p></div>' +
      '<div class="form__actions"><button class="btn btn--leaf" type="submit">Registrar mi narración</button></div>' +
      "</form>";
    document
      .getElementById("narracion-form")
      .addEventListener("submit", function (ev) {
        ev.preventDefault();
        var type = document.getElementById("nr-tipo").value;
        var detail = document.getElementById("nr-detalle").value.trim();
        if (!type || !detail) {
          alert("Elige el tipo y escribe el detalle de tu narración.");
          return;
        }
        state.narration = {
          type: type,
          detail: detail,
          date: new Date().toISOString().slice(0, 10)
        };
        saveState(state);
        checkNewCompletions();
        renderAll();
      });
  }

  /* ---- Exámenes: una pregunta a la vez, con retroalimentación
     inmediata (correcto/incorrecto + la respuesta correcta). ---- */
  var quizRoot = document.getElementById("quiz-root");
  var quizState = null; // { level, index, score, answered }

  function startExam(level) {
    if (!state.profile) {
      alert("Primero crea tu perfil para hacer el examen.");
      return;
    }
    if (level > 1 && !isLevelComplete(level - 1)) {
      alert("Completa primero el Nivel " + (level - 1) + ".");
      return;
    }
    quizState = { level: level, index: 0, score: 0, answered: false };
    renderQuestion();
    if (quizRoot) {
      quizRoot.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  function renderQuestion() {
    if (!quizRoot || !quizState) return;
    var level = quizState.level;
    var questions = EXAMS[level];
    var q = questions[quizState.index];
    var shuffled = shuffle(q.options);
    var correct = q.options[0];

    quizRoot.innerHTML =
      '<div class="quiz">' +
      '<p class="quiz__counter">Examen de Nivel ' + level + " · Pregunta " + (quizState.index + 1) + " de " + questions.length + "</p>" +
      '<p class="quiz__question">' + escapeHtml(q.q) + "</p>" +
      '<ul class="quiz__options">' +
      shuffled
        .map(function (opt) {
          return (
            '<li><button class="quiz__option" type="button" data-option="' +
            escapeHtml(opt) +
            '">' +
            escapeHtml(opt) +
            "</button></li>"
          );
        })
        .join("") +
      "</ul>" +
      '<div id="quiz-feedback"></div>' +
      '<div class="btn-row" id="quiz-next-row" style="display:none">' +
      '<button class="btn btn--primary" type="button" id="quiz-next">' +
      (quizState.index + 1 < questions.length ? "Siguiente pregunta" : "Ver mi resultado") +
      "</button></div></div>";

    quizRoot.querySelectorAll(".quiz__option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (quizState.answered) return;
        quizState.answered = true;
        var chosen = btn.getAttribute("data-option");
        var isCorrect = chosen === correct;
        if (isCorrect) quizState.score++;

        // Marcar todas las opciones: la correcta en verde, la
        // elegida (si fue incorrecta) en rojo.
        quizRoot.querySelectorAll(".quiz__option").forEach(function (b) {
          b.disabled = true;
          if (b.getAttribute("data-option") === correct) {
            b.classList.add("quiz__option--correct");
          } else if (b === btn) {
            b.classList.add("quiz__option--wrong");
          }
        });

        var feedback = document.getElementById("quiz-feedback");
        feedback.innerHTML = isCorrect
          ? '<p class="quiz__feedback quiz__feedback--correct">Correcto.</p>'
          : '<p class="quiz__feedback quiz__feedback--wrong">Incorrecto. La respuesta correcta es: <strong>' +
            escapeHtml(correct) +
            "</strong></p>";
        document.getElementById("quiz-next-row").style.display = "flex";
        document
          .getElementById("quiz-next")
          .addEventListener("click", function () {
            quizState.index++;
            quizState.answered = false;
            if (quizState.index < questions.length) {
              renderQuestion();
            } else {
              finishExam();
            }
          });
      });
    });
  }

  function finishExam() {
    if (!quizRoot || !quizState) return;
    var level = quizState.level;
    var score = quizState.score;
    var total = EXAMS[level].length;
    var passed = score >= PASS_SCORE;

    // Guardar el mejor puntaje (no se pierde un aprobado anterior).
    var prev = state.exams[level];
    if (!prev || score > prev.score) {
      state.exams[level] = {
        score: score,
        date: new Date().toISOString().slice(0, 10)
      };
    }
    saveState(state);

    if (passed) playPassSound();
    checkNewCompletions();

    quizRoot.innerHTML =
      '<div class="quiz">' +
      '<p class="quiz__counter">Examen de Nivel ' + level + " · Resultado</p>" +
      '<p class="quiz__score">' +
      score +
      " de " +
      total +
      " respuestas correctas" +
      "<small>" +
      (passed
        ? "Aprobado. ¡Felicidades!"
        : "No aprobado: se necesitan mínimo 4 de 5. Puedes intentarlo de nuevo cuando quieras.") +
      "</small></p>" +
      '<div class="btn-row">' +
      '<button class="btn btn--primary" type="button" id="quiz-retry">Volver a hacer el examen</button>' +
      '<button class="btn btn--outline" type="button" id="quiz-close">Cerrar</button>' +
      "</div></div>";

    document.getElementById("quiz-retry").addEventListener("click", function () {
      startExam(level);
    });
    document.getElementById("quiz-close").addEventListener("click", function () {
      quizRoot.innerHTML = "";
    });
    renderProgress();
  }

  /* ---- Solicitud de certificado ----
     Abre un correo prellenado (mailto) y ofrece el equivalente por
     WhatsApp, con nombre, nivel, puntajes y prácticas. Marca el
     nivel como "certificado solicitado". */
  function certificateText(level) {
    var p = state.profile || {};
    var lines = [
      "Hola, soy " + (p.nombre || "") + " y completé el Nivel " + level + " (" + LEVELS[level].name + ") de la Escuela Nacional de Narración Oral Escénica.",
      "",
      "Correo: " + (p.correo || ""),
      p.whatsapp ? "WhatsApp: " + p.whatsapp : "",
      "",
      "Mis puntajes:"
    ];
    [1, 2, 3].forEach(function (l) {
      if (state.exams[l]) {
        lines.push("- Examen de Nivel " + l + ": " + state.exams[l].score + " de 5");
      }
    });
    lines.push("", "Prácticas registradas: " + state.practices.length);
    state.practices.forEach(function (pr) {
      lines.push("- " + pr.date + ": " + pr.title);
    });
    if (level === 3 && state.narration) {
      lines.push("", "Narración para evaluación: " + state.narration.type + " — " + state.narration.detail);
    }
    lines.push("", "Solicito mi certificado de Nivel " + level + ". ¡Gracias!");
    return lines.join("\n");
  }

  function requestCertificate(level) {
    if (!isLevelComplete(level)) return;
    var text = certificateText(level);
    var subject = "Solicitud de certificado — Nivel " + level + " (" + LEVELS[level].name + ")";
    var mailto =
      "mailto:info@festivalpurocuento.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(text);
    var wa =
      "https://wa.me/50687252809?text=" + encodeURIComponent(text);

    state.requested[level] = true;
    saveState(state);
    renderProgress();

    // Mostrar ambas vías para que la persona elija.
    var box = document.getElementById("request-box-" + level);
    var target = document.getElementById("nivel-" + level);
    var div = document.createElement("div");
    div.className = "notice";
    div.style.marginTop = "1rem";
    div.innerHTML =
      "<p><strong>Tu solicitud está lista para enviar.</strong> Elige por dónde enviarla a la Fundación:</p>" +
      '<div class="btn-row">' +
      '<a class="btn btn--primary" href="' + mailto + '">Enviar por correo</a>' +
      '<a class="btn btn--whatsapp" href="' + wa + '" target="_blank" rel="noopener">Enviar por WhatsApp</a>' +
      "</div>" +
      "<p style=\"margin-top:.8rem\">Tu nivel quedó marcado como «certificado solicitado». La Fundación emite el certificado después de verificar tu progreso y tu práctica.</p>";
    if (target) target.appendChild(div);
    void box;
  }

  /* ---- Resumen de avance en certificacion.html (si hay perfil) ---- */
  var certStatus = document.getElementById("cert-status");
  function renderCertStatus() {
    if (!certStatus) return;
    if (!state.profile) {
      certStatus.innerHTML =
        '<p>Aún no tienes perfil en este navegador. <a href="mi-perfil.html">Crea tu perfil</a> para empezar tu ruta de certificación.</p>';
      return;
    }
    var items = [1, 2, 3]
      .map(function (l) {
        return (
          "<li><strong>Nivel " +
          l +
          " — " +
          LEVELS[l].name +
          ":</strong> " +
          statusLabel(levelStatus(l)) +
          " (" +
          levelProgress(l) +
          "%)</li>"
        );
      })
      .join("");
    certStatus.innerHTML =
      "<p><strong>" +
      escapeHtml(state.profile.nombre) +
      "</strong>, tu avance en este navegador:</p><ul>" +
      items +
      '</ul><p><a href="mi-perfil.html">Ver mi perfil completo →</a></p>';
  }

  function renderAll() {
    renderProfile();
    renderProgress();
    renderPractices();
    renderNarration();
    renderCertStatus();
  }

  renderAll();
})();
