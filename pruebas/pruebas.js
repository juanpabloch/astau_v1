/* ==========================================================================
   ASTAU · Laboratorio de Animaciones (pruebas/pruebas.js)
   Controla:
   1. Selector de propuestas (01 a 08) + URL compartible (?opcion=1&pagina=inicio)
   2. Cambio en vivo entre contexto "Inicio" y contexto "Astau"
   3. Motores de animación suaves, sin secuestrar la rueda del mouse (100% fluido)
   4. Modo limpio (tecla H) y pausa accesible de videos
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     REGISTRO DE PROPUESTAS (Agregá aquí nuevas opciones para documentarlas)
     ------------------------------------------------------------------------ */
  var OPCIONES_META = {
    "p1": {
      short: "P1 · Carrusel",
      tag: "Prácticas Mobile · P1 · Carrusel de Láminas",
      desc: "Tarjetas 4:5 con asomo de la siguiente práctica (peek) y scroll-snap suave. Luce las fotos en grande sin alargar el scroll vertical de la home."
    },
    "p2": {
      short: "P2 · Visor + Índice",
      tag: "Prácticas Mobile · P2 · Visor Vivo + Índice",
      desc: "La traducción más fiel a desktop: foto destacada arriba con crossfade suave y debajo la lista editorial de las 7 prácticas con acceso directo."
    },
    "p3": {
      short: "P3 · Acordeón",
      tag: "Prácticas Mobile · P3 · Acordeón Visual",
      desc: "Conserva la lista minimalista con líneas finas; la primera práctica abre desplegada y al tocar cada una se revela su foto y breve invitación."
    },
    "p4": {
      short: "P4 · Miniaturas",
      tag: "Prácticas Mobile · P4 · Lista Editorial con Miniaturas",
      desc: "Las 7 prácticas y sus 7 fotos visibles de un vistazo sin gestos ocultos. Un solo toque lleva directo a la clase; cero fricción y máxima calma."
    },
    "p5": {
      short: "P5 · Postales",
      tag: "Prácticas Mobile · P5 · Grilla de Postales en Calma",
      desc: "Grilla editorial de 2 columnas con aire generoso y cierre contemplativo ancho en Meditación. Equilibra protagonismo visual y recorrido corto."
    },
    "c1": {
      short: "C1 · Clases: Cierre 2 Col.",
      tag: "Página Clases · C1 · Cierre Compacto en 2 Columnas",
      desc: "Mantiene el formato editorial idéntico de clases/index.html. Reorganiza Duración + Guía a la izquierda y el CTA a la derecha en una misma franja bajo la línea divisoria, ahorrando ~770px de scroll."
    },
    "c2": {
      short: "C2 · Clases: Fila Única",
      tag: "Página Clases · C2 · Barra Divisoria Activa (Fila Única Inline)",
      desc: "Mantiene el formato editorial actual. Condensa Duración, Guía y CTA en un único renglón horizontal continuo y equilibrado bajo la línea, ahorrando ~910px de scroll."
    },
    "c3": {
      short: "C3 · Clases: Metas en Cabecera",
      tag: "Página Clases · C3 · Metadatos en Cabecera + CTA al Pie",
      desc: "Mantiene el formato actual. Reubica Duración y Guía como subtítulo junto al H2 y remata con la línea y el botón de horarios, ahorrando ~840px de scroll."
    },
    "1": {
      short: "01 · Editorial",
      tag: "Propuesta 01 · Tu idea + Neue Montreal",
      desc: "Bloques tipográficos monumentales que emergen desde una máscara limpia con líneas horizontales que se dibujan solas. Transmite silencio editorial y orden."
    },
    "2": {
      short: "02 · Escena Fija",
      tag: "Propuesta 02 · Inspirada en Breakthrough Energy",
      desc: "Escena fija sobre fondo constante (#e8e3db). Las frases inhalan y exhalan en un mismo punto mientras el logo de ASTAU cambia suavemente de color con el recorrido."
    },
    "3": {
      short: "03 · Ventana Viva",
      tag: "Propuesta 03 · Inspirada en Lightship RV",
      desc: "Ventana arquitectónica con fotos reales de la sala que se abre suavemente al scrollear y acompaña a los grandes bloques de texto. Muy cálida y humana."
    },
    "4": {
      short: "04 · Foco Suave",
      tag: "Propuesta 04 · Inspirada en Motion Zajno + Body Scan",
      desc: "Todas las estrofas descansan en calma desde el inicio; solo la frase a la altura de los ojos cobra nitidez plena y color ciruela, como llevar la atención en meditación."
    },
    "5": {
      short: "05 · Luz & Aire",
      tag: "Propuesta 05 · Inspirada en 222jy/gggg (Versión Yoga)",
      desc: "Reemplaza la línea rígida por halos difusos de luz ciruela y salvia que respiran lentamente detrás de láminas de papel translúcido."
    },
    "6": {
      short: "06 · Lino Sticky",
      tag: "Propuesta 06 · Extra Diseño · Láminas de Lino (Sticky)",
      desc: "Grandes tarjetas a ancho completo en tonos piedra, arena y ciruela que se posan suavemente una sobre otra como telas de lino."
    },
    "7": {
      short: "07 · Tipo Viva",
      tag: "Propuesta 07 · Extra Diseño · Tipografía Viva Variable",
      desc: "Aprovecha la fuente variable DM Sans de ASTAU: al scrollear, las palabras clave cobran cuerpo y peso orgánico mientras se abre silencio en el centro."
    },
    "8": {
      short: "08 · Galería",
      tag: "Propuesta 08 · Extra Clienta · Galería en Calma (Parallax)",
      desc: "Bloques grandes centrados acompañados en los márgenes por postales reales del estudio flotando a distintas velocidades suaves."
    }
  };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var activeOpt = "1";
  var activeContext = "inicio";
  var rafPending = false;

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /* ------------------------------------------------------------------------
     1. ESTADO DE PESTAÑAS, CONTEXTO Y PARÁMETROS URL
     ------------------------------------------------------------------------ */

  var tabs = $$('.lab-tablist [role="tab"]');
  var panels = $$('[role="tabpanel"]');
  var contextBtns = $$("[data-set-context]");
  var noteTag = $("#noteTag");
  var noteDesc = $("#noteDesc");
  var compactLabel = $("#compactLabel");
  var quickContextBtn = $("#quickContextBtn");
  var prevOptBtn = $("#prevOptBtn");
  var nextOptBtn = $("#nextOptBtn");
  var expandDrawerBtn = $("#expandDrawerBtn");
  var labDrawer = $("#labDrawer");
  var labBar = $("#labBar");
  var labDragBtn = $("#labDragBtn");
  var dockCornerBtn = $("#dockCornerBtn");
  var labLive = $("#labLive");
  var hideBarBtn = $("#hideBarBtn");
  var restoreBarBtn = $("#restoreBarBtn");
  var copyLinkBtn = $("#copyLinkBtn");
  var pauseMediaBtn = $("#pauseMediaBtn");
  var jumpToAnimBtn = $("#jumpToAnimBtn");
  var siteHeader = $("#siteHeader");
  var quickOptBtns = $$("[data-quick-opt]");
  var pmSwitcherDesc = $("#pmSwitcherDesc");
  var optKeys = tabs.map(function (t) {
    return t.getAttribute("data-opt");
  });
  var liveTimer = null;

  function announce(msg) {
    if (!labLive) return;
    labLive.textContent = msg;
    if (liveTimer) window.clearTimeout(liveTimer);
    liveTimer = window.setTimeout(function () {
      labLive.textContent = "";
    }, 1200);
  }

  function setDrawerOpen(open) {
    if (!labDrawer || !expandDrawerBtn || !labBar) return;
    labDrawer.hidden = !open;
    labBar.classList.toggle("is-expanded", open);
    expandDrawerBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      var activeTab = $('.lab-tablist [role="tab"][aria-selected="true"]');
      if (activeTab && typeof activeTab.scrollIntoView === "function") {
        try {
          activeTab.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
        } catch (e) {}
      }
      clampCustomPosition();
    }
  }

  function syncUrl() {
    if (!window.history || !window.history.replaceState) return;
    var url = new URL(window.location.href);
    url.searchParams.set("opcion", activeOpt);
    url.searchParams.set("pagina", activeContext);
    window.history.replaceState(null, "", url.toString());
  }

  function selectOption(optId, shouldScrollToStage) {
    if (!OPCIONES_META[optId]) optId = "p1";
    activeOpt = optId;
    document.body.setAttribute("data-mode", /^p\d+$/.test(optId) ? "practicas-mobile" : "manifiesto");

    tabs.forEach(function (tab) {
      var isSelected = tab.getAttribute("data-opt") === optId;
      tab.setAttribute("aria-selected", isSelected ? "true" : "false");
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
      if (isSelected) {
        tab.setAttribute("focusgroupstart", "");
        if (typeof tab.scrollIntoView === "function") {
          try {
            tab.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
          } catch (e) {
            tab.scrollIntoView({ block: "nearest", inline: "nearest" });
          }
        }
      } else {
        tab.removeAttribute("focusgroupstart");
      }
    });

    panels.forEach(function (panel) {
      var isMatch = panel.id === "panel-opt-" + optId;
      panel.hidden = !isMatch;
      if (isMatch) {
        panel.setAttribute("tabindex", "0");
      } else {
        panel.removeAttribute("tabindex");
      }
    });

    var meta = OPCIONES_META[optId];
    if (meta) {
      if (noteTag) noteTag.textContent = meta.tag;
      if (noteDesc) noteDesc.textContent = meta.desc;
      if (compactLabel) compactLabel.textContent = meta.short || "0" + optId;
      if (pmSwitcherDesc) pmSwitcherDesc.textContent = meta.desc;
    }

    quickOptBtns.forEach(function (btn) {
      var isActive = btn.getAttribute("data-quick-opt") === optId;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    syncUrl();
    refreshRevealObservers();
    buildStickyDots();
    scheduleScrollUpdate();

    if (shouldScrollToStage) {
      var stageEl = $("#escenario-pruebas");
      if (stageEl) {
        var y = stageEl.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? "auto" : "smooth" });
      }
    }
  }

  function stepOption(delta) {
    var idx = optKeys.indexOf(activeOpt);
    var nextIdx = (idx + delta + optKeys.length) % optKeys.length;
    selectOption(optKeys[nextIdx], true);
  }

  function selectContext(ctx) {
    activeContext = ctx === "astau" ? "astau" : "inicio";
    document.body.setAttribute("data-context", activeContext);

    if (quickContextBtn) {
      quickContextBtn.textContent = activeContext === "astau" ? "Astau" : "Inicio";
    }

    contextBtns.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-set-context") === activeContext);
    });

    $$("[data-context-only]").forEach(function (el) {
      el.hidden = el.getAttribute("data-context-only") !== activeContext;
    });

    $$("[data-copy='eyebrow']").forEach(function (el) {
      el.textContent = activeContext === "astau" ? "¿Qué es ASTAU?" : "La práctica";
    });

    $$("[data-nav-indicator]").forEach(function (el) {
      el.classList.toggle("is-current", el.getAttribute("data-nav-indicator") === activeContext);
    });

    var logoIni = $(".footer-logo-inicio");
    var logoAst = $(".footer-logo-astau");
    if (logoIni && logoAst) {
      logoIni.hidden = activeContext !== "inicio";
      logoAst.hidden = activeContext !== "astau";
    }

    syncUrl();
    refreshRevealObservers();
    buildStickyDots();
    scheduleScrollUpdate();
  }

  /* Eventos de cápsula compacta, cajón desplegable, esquinas y arrastre */
  if (prevOptBtn) {
    prevOptBtn.addEventListener("click", function () {
      stepOption(-1);
    });
  }

  if (nextOptBtn) {
    nextOptBtn.addEventListener("click", function () {
      stepOption(1);
    });
  }

  if (quickContextBtn) {
    quickContextBtn.addEventListener("click", function () {
      selectContext(activeContext === "inicio" ? "astau" : "inicio");
    });
  }

  if (expandDrawerBtn) {
    expandDrawerBtn.addEventListener("click", function () {
      setDrawerOpen(labDrawer.hidden);
    });
  }

  /* Cerrar cajón al hacer clic fuera o al elegir una pestaña */
  document.addEventListener("pointerdown", function (ev) {
    if (labDrawer && !labDrawer.hidden && labBar && !labBar.contains(ev.target)) {
      setDrawerOpen(false);
    }
  });

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectOption(tab.getAttribute("data-opt"), true);
      setDrawerOpen(false);
    });

    tab.addEventListener("keydown", function (ev) {
      var nextIdx = -1;
      if (ev.key === "ArrowRight") nextIdx = (index + 1) % tabs.length;
      if (ev.key === "ArrowLeft") nextIdx = (index - 1 + tabs.length) % tabs.length;
      if (ev.key === "Home") nextIdx = 0;
      if (ev.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx !== -1) {
        ev.preventDefault();
        tabs[nextIdx].focus();
        selectOption(tabs[nextIdx].getAttribute("data-opt"), true);
      }
    });
  });

  contextBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectContext(btn.getAttribute("data-set-context"));
    });
  });

  quickOptBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectOption(btn.getAttribute("data-quick-opt"), true);
    });
  });

  /* Reubicación en 1 clic por las 4 esquinas + Arrastre libre accesible */
  var DOCKS = [
    { id: "bottom-right", label: "abajo a la derecha" },
    { id: "top-right", label: "arriba a la derecha" },
    { id: "top-left", label: "arriba a la izquierda" },
    { id: "bottom-left", label: "abajo a la izquierda" }
  ];
  var dockIdx = 0;

  function applyDock(dockId, labelMsg) {
    if (!labBar) return;
    labBar.style.left = "";
    labBar.style.top = "";
    labBar.style.flexDirection = "";
    labBar.style.alignItems = "";
    labBar.setAttribute("data-dock", dockId);
    if (labelMsg) announce("Panel ubicado " + labelMsg);
  }

  if (dockCornerBtn) {
    dockCornerBtn.addEventListener("click", function () {
      dockIdx = (dockIdx + 1) % DOCKS.length;
      applyDock(DOCKS[dockIdx].id, DOCKS[dockIdx].label);
    });
  }

  function moveBarTo(left, top) {
    if (!labBar) return;
    var pad = 8;
    var maxLeft = Math.max(pad, window.innerWidth - labBar.offsetWidth - pad);
    var maxTop = Math.max(pad, window.innerHeight - labBar.offsetHeight - pad);
    var clampedX = clamp(left, pad, maxLeft);
    var clampedY = clamp(top, pad, maxTop);

    labBar.setAttribute("data-dock", "custom");
    labBar.style.left = Math.round(clampedX) + "px";
    labBar.style.top = Math.round(clampedY) + "px";
    /* Si queda en la mitad superior, el cajón abre hacia abajo; si queda abajo, abre hacia arriba */
    var inUpperHalf = clampedY < window.innerHeight * 0.45;
    labBar.style.flexDirection = inUpperHalf ? "column" : "column-reverse";
    labBar.style.alignItems = clampedX < window.innerWidth * 0.5 ? "flex-start" : "flex-end";
  }

  function clampCustomPosition() {
    if (!labBar || labBar.getAttribute("data-dock") !== "custom") return;
    var rect = labBar.getBoundingClientRect();
    moveBarTo(rect.left, rect.top);
  }

  if (labDragBtn && labBar) {
    labDragBtn.hidden = false;
    var startX = 0;
    var startY = 0;
    var offsetX = 0;
    var offsetY = 0;
    var movedEnough = false;

    labDragBtn.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      var rect = labBar.getBoundingClientRect();
      startX = ev.clientX;
      startY = ev.clientY;
      offsetX = ev.clientX - rect.left;
      offsetY = ev.clientY - rect.top;
      movedEnough = false;
      labDragBtn.setPointerCapture(ev.pointerId);
    });

    labDragBtn.addEventListener("pointermove", function (ev) {
      if (!labDragBtn.hasPointerCapture(ev.pointerId)) return;
      if (!movedEnough && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 4) return;
      movedEnough = true;
      labDragBtn.classList.add("dragging");
      moveBarTo(ev.clientX - offsetX, ev.clientY - offsetY);
    });

    labDragBtn.addEventListener("lostpointercapture", function () {
      if (labDragBtn.classList.contains("dragging")) {
        labDragBtn.classList.remove("dragging");
        announce("Panel reposicionado");
      }
    });

    labDragBtn.addEventListener("keydown", function (ev) {
      var dx = 0;
      var dy = 0;
      var dirLabel = "";
      if (ev.key === "ArrowLeft") { dx = -20; dirLabel = "a la izquierda"; }
      else if (ev.key === "ArrowRight") { dx = 20; dirLabel = "a la derecha"; }
      else if (ev.key === "ArrowUp") { dy = -20; dirLabel = "hacia arriba"; }
      else if (ev.key === "ArrowDown") { dy = 20; dirLabel = "hacia abajo"; }
      if (!dx && !dy) return;
      ev.preventDefault();
      var rect = labBar.getBoundingClientRect();
      moveBarTo(rect.left + dx, rect.top + dy);
      announce("Panel movido " + dirLabel);
    });
  }

  function setBarHidden(hidden) {
    if (!labBar || !restoreBarBtn) return;
    if (hidden) setDrawerOpen(false);
    labBar.classList.toggle("is-hidden", hidden);
    restoreBarBtn.hidden = !hidden;
  }

  if (hideBarBtn) {
    hideBarBtn.addEventListener("click", function () {
      setBarHidden(true);
    });
  }

  if (restoreBarBtn) {
    restoreBarBtn.addEventListener("click", function () {
      setBarHidden(false);
    });
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && labDrawer && !labDrawer.hidden) {
      setDrawerOpen(false);
      if (expandDrawerBtn) expandDrawerBtn.focus();
      return;
    }
    var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea") return;
    if (ev.key === "h" || ev.key === "H") {
      setBarHidden(!labBar.classList.contains("is-hidden"));
    }
  });

  if (jumpToAnimBtn) {
    jumpToAnimBtn.addEventListener("click", function () {
      var stageEl = $("#escenario-pruebas");
      if (stageEl) {
        var y = stageEl.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", function () {
      syncUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href);
      }
      var original = copyLinkBtn.textContent;
      copyLinkBtn.textContent = "¡Copiado!";
      window.setTimeout(function () {
        copyLinkBtn.textContent = original;
      }, 1600);
    });
  }

  /* Control de pausa para videos ambientales (WCAG 2.2.2) */
  var videosPaused = reduceMotion;
  var ambientVideos = $$(".js-ambient-video");
  if (reduceMotion) {
    ambientVideos.forEach(function (v) {
      v.removeAttribute("autoplay");
      v.pause();
    });
    if (pauseMediaBtn) pauseMediaBtn.textContent = "Reproducir video";
  }

  if (pauseMediaBtn) {
    pauseMediaBtn.addEventListener("click", function () {
      videosPaused = !videosPaused;
      document.body.classList.toggle("is-media-paused", videosPaused);
      ambientVideos.forEach(function (v) {
        if (videosPaused) {
          v.pause();
        } else {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        }
      });
      pauseMediaBtn.textContent = videosPaused ? "Reproducir video" : "Pausar video";
    });
  }

  /* ------------------------------------------------------------------------
     2. OBSERVADORES DE ENTRADA SUAVE (Opción 01 y Opción 08)
     ------------------------------------------------------------------------ */

  var revealObserver = null;

  function refreshRevealObservers() {
    var targets = $$(".js-ed-block, .js-gal-stanza");
    if (revealObserver) {
      revealObserver.disconnect();
    }
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-inview");
      });
      return;
    }

    targets.forEach(function (el) {
      el.classList.remove("is-inview");
    });

    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
          }
        });
      },
      { rootMargin: "0px 0px -14% 0px", threshold: 0.12 }
    );

    targets.forEach(function (el) {
      if (!el.closest("[hidden]")) {
        revealObserver.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. MOTORES CONTINUOS VINCULADOS AL SCROLL (Opciones 02, 03, 04, 05, 06, 07, 08)
     ------------------------------------------------------------------------ */

  function buildStickyDots() {
    var dotsWrap = $("[data-sticky-dots]");
    var activeViewport = $(".opt-sticky-track .sticky-viewport:not([hidden])");
    if (!dotsWrap || !activeViewport) return;
    var slides = $$(".sticky-slide", activeViewport);
    dotsWrap.innerHTML = "";
    slides.forEach(function (_, idx) {
      var dot = document.createElement("span");
      dot.className = "sticky-dot" + (idx === 0 ? " is-active" : "");
      dotsWrap.appendChild(dot);
    });
  }

  /* Paletas de color para el isotipo grande translúcido (con más alfa sobre #e8e3db)
     y versión entonada para el logo sólido del header */
  var WATERMARK_STOPS_INICIO = [
    [130, 117, 103], // Piedra tierra tibia
    [82, 112, 79],   // Salvia profundo (al tener alfa suave se ve verde salvia sedoso)
    [148, 72, 102],  // Malva arcilla
    [91, 46, 68]     // Ciruela institucional ASTAU (#5b2e44)
  ];

  var WATERMARK_STOPS_ASTAU = [
    [130, 117, 103], // Piedra tierra tibia
    [82, 112, 79],   // Salvia profundo
    [91, 46, 68]     // Ciruela institucional ASTAU
  ];

  var HEADER_STOPS_INICIO = [
    [138, 130, 120],
    [108, 124, 102],
    [136, 86, 108],
    [91, 46, 68]
  ];

  var HEADER_STOPS_ASTAU = [
    [138, 130, 120],
    [108, 124, 102],
    [91, 46, 68]
  ];

  var stickySmoothedP = null;
  var stickyRotP = null;
  var stickySettleRaf = null;

  function interpolatePalette(stops, t) {
    if (!stops || !stops.length) return "rgb(91, 46, 68)";
    if (stops.length === 1) return "rgb(" + stops[0].join(", ") + ")";
    var scaled = clamp(t, 0, 1) * (stops.length - 1);
    var idx = Math.min(stops.length - 2, Math.floor(scaled));
    var frac = smoothstep(0, 1, scaled - idx);
    var a = stops[idx];
    var b = stops[idx + 1];
    var r = Math.round(a[0] + (b[0] - a[0]) * frac);
    var g = Math.round(a[1] + (b[1] - a[1]) * frac);
    var bl = Math.round(a[2] + (b[2] - a[2]) * frac);
    return "rgb(" + r + ", " + g + ", " + bl + ")";
  }

  function renderStickyProgress(track, stage, activeViewport, rect, p) {
    var slides = $$(".sticky-slide", activeViewport);
    var n = slides.length || 1;
    var exact = p * (n - 0.0001);
    var activeIdx = Math.min(n - 1, Math.floor(exact));

    var wmStops = activeContext === "astau" ? WATERMARK_STOPS_ASTAU : WATERMARK_STOPS_INICIO;
    var hdrStops = activeContext === "astau" ? HEADER_STOPS_ASTAU : HEADER_STOPS_INICIO;
    var wmColor = interpolatePalette(wmStops, p);
    var hdrColor = interpolatePalette(hdrStops, p);

    stage.style.setProperty("--mark-color", wmColor);
    /* Giro ultra lento, casi imperceptible (apenas 5.5° en todo el recorrido) */
    var rotProgress = stickyRotP !== null ? stickyRotP : p;
    stage.style.setProperty("--mark-rot", (rotProgress * 5.5).toFixed(2) + "deg");

    if (siteHeader) {
      var inStickyBand = rect.top <= 88 && rect.bottom >= 88;
      if (inStickyBand) {
        siteHeader.style.setProperty("--header-logo-color", hdrColor);
      } else {
        siteHeader.style.removeProperty("--header-logo-color");
      }
    }

    var counter = $("[data-sticky-counter]", track);
    if (counter) {
      counter.textContent = "0" + (activeIdx + 1) + " / 0" + n;
    }

    var dots = $$(".sticky-dot", track);
    dots.forEach(function (d, i) {
      d.classList.toggle("is-active", i === activeIdx);
    });

    slides.forEach(function (slide, i) {
      var localStart = i / n;
      var localEnd = (i + 1) / n;
      var center = (localStart + localEnd) * 0.5;
      var halfSpan = (localEnd - localStart) * 0.5;
      var normDist = (p - center) / Math.max(0.001, halfSpan);

      var alpha = 0;
      var ty = 0;

      if (i === 0 && p < center) {
        alpha = 1;
        ty = 0;
      } else if (i === n - 1 && p > center) {
        alpha = 1;
        ty = 0;
      } else if (Math.abs(normDist) <= 1.12) {
        /* Meseta amplia de lectura (0 a 0.48) y fundido lento entre estrofas */
        alpha = 1 - smoothstep(0.48, 1.04, Math.abs(normDist));
        ty = -normDist * 20;
      }

      slide.style.opacity = alpha.toFixed(3);
      slide.style.transform = "translateY(" + ty.toFixed(1) + "px)";
      slide.style.pointerEvents = alpha > 0.6 ? "auto" : "none";
    });
  }

  function updateStickyScene(vh) {
    var track = $(".js-sticky-scene");
    if (!track || track.closest("[hidden]") || reduceMotion) {
      if (stickySettleRaf) {
        window.cancelAnimationFrame(stickySettleRaf);
        stickySettleRaf = null;
      }
      stickySmoothedP = null;
      stickyRotP = null;
      if (siteHeader) siteHeader.style.removeProperty("--header-logo-color");
      return;
    }

    var stage = $(".opt-sticky-stage", track);
    var activeViewport = $(".sticky-viewport:not([hidden])", track);
    if (!activeViewport || !stage) return;

    var rect = track.getBoundingClientRect();
    var scrollable = Math.max(1, rect.height - vh);
    var targetP = clamp(-rect.top / scrollable, 0, 1);

    if (stickySmoothedP === null) {
      stickySmoothedP = targetP;
      stickyRotP = targetP;
    }

    function stepSmooth() {
      var curVh = window.innerHeight || document.documentElement.clientHeight || 800;
      var curRect = track.getBoundingClientRect();
      var curScrollable = Math.max(1, curRect.height - curVh);
      var curTarget = clamp(-curRect.top / curScrollable, 0, 1);
      var diff = curTarget - stickySmoothedP;
      var rotDiff = curTarget - stickyRotP;

      /* Amortiguación lenta para el texto (0.075) y aún más flotante para el giro (0.035) */
      if (Math.abs(diff) > 0.0004 || Math.abs(rotDiff) > 0.0004) {
        stickySmoothedP += diff * 0.075;
        stickyRotP += rotDiff * 0.035;
        renderStickyProgress(track, stage, activeViewport, curRect, stickySmoothedP);
        stickySettleRaf = window.requestAnimationFrame(stepSmooth);
      } else {
        stickySmoothedP = curTarget;
        stickyRotP = curTarget;
        renderStickyProgress(track, stage, activeViewport, curRect, stickySmoothedP);
        stickySettleRaf = null;
      }
    }

    if (!stickySettleRaf) {
      stickySettleRaf = window.requestAnimationFrame(stepSmooth);
    }
  }

  function updateWindowScene(vh) {
    var sec = $(".js-window-scene");
    if (!sec || sec.closest("[hidden]")) return;

    var frame = $("[data-window-frame]", sec);
    var rect = sec.getBoundingClientRect();

    if (frame && !reduceMotion) {
      /* La ventana nace ligeramente enmarcada y se abre suavemente al entrar */
      var openP = smoothstep(vh * 0.85, vh * 0.15, rect.top);
      var insetY = (1 - openP) * 14;
      var insetX = (1 - openP) * 11;
      frame.style.clipPath =
        "inset(" + insetY.toFixed(2) + "% " + insetX.toFixed(2) + "% round 1.25rem)";
    }

    var stepsWrap = $(".window-steps:not([hidden])", sec);
    if (!stepsWrap) return;
    var steps = $$(".win-step", stepsWrap);
    var imgs = $$(".window-img", sec);
    var bestIdx = 0;
    var minDist = Infinity;
    var targetY = vh * 0.48;

    steps.forEach(function (step, idx) {
      var r = step.getBoundingClientRect();
      var center = r.top + r.height * 0.5;
      var d = Math.abs(center - targetY);
      if (d < minDist) {
        minDist = d;
        bestIdx = idx;
      }
      if (!reduceMotion) {
        var focus = 1 - smoothstep(vh * 0.14, vh * 0.55, d);
        step.style.opacity = (0.28 + 0.72 * focus).toFixed(3);
      }
    });

    imgs.forEach(function (img, idx) {
      img.classList.toggle("is-active", idx === bestIdx % imgs.length);
    });
  }

  function updateScanScene(vh) {
    var sec = $(".js-scan-scene");
    if (!sec || sec.closest("[hidden]")) return;

    var list = $(".scan-list:not([hidden])", sec);
    if (!list) return;
    var items = $$(".js-scan-item", list);
    var eyeY = vh * 0.48;

    items.forEach(function (item) {
      if (reduceMotion) {
        item.style.opacity = "1";
        item.style.transform = "none";
        item.classList.add("is-focused");
        return;
      }
      var r = item.getBoundingClientRect();
      var center = r.top + r.height * 0.5;
      var dist = Math.abs(center - eyeY);
      var focus = 1 - smoothstep(vh * 0.08, vh * 0.46, dist);

      item.style.opacity = (0.18 + 0.82 * focus).toFixed(3);
      item.style.transform = "translateX(" + (focus * 10).toFixed(1) + "px)";
      item.classList.toggle("is-focused", focus > 0.62);
    });
  }

  function updateAuraScene(vh) {
    var sec = $(".js-aura-scene");
    if (!sec || sec.closest("[hidden]") || reduceMotion) return;

    var r = sec.getBoundingClientRect();
    var p = clamp((vh - r.top) / Math.max(1, r.height + vh), 0, 1);
    var plum = $("[data-aura-plum]", sec);
    var sage = $("[data-aura-sage]", sec);

    if (plum) {
      plum.style.transform =
        "translate3d(" + (Math.sin(p * Math.PI) * 90).toFixed(1) + "px, " + (p * 180 - 60).toFixed(1) + "px, 0)";
    }
    if (sage) {
      sage.style.transform =
        "translate3d(" + (-Math.cos(p * Math.PI) * 80).toFixed(1) + "px, " + (-p * 140 + 70).toFixed(1) + "px, 0)";
    }

    /* Fallback para navegadores sin animation-timeline: view() */
    if (!window.CSS || !window.CSS.supports || !window.CSS.supports("(animation-timeline: view()) and (animation-range: entry)")) {
      var stack = $(".aura-stack:not([hidden])", sec);
      if (!stack) return;
      $$(".js-aura-sheet", stack).forEach(function (sheet) {
        var sr = sheet.getBoundingClientRect();
        var vis = 1 - smoothstep(vh * 0.15, vh * 0.62, Math.abs(sr.top + sr.height * 0.5 - vh * 0.5));
        sheet.style.opacity = (0.28 + 0.72 * vis).toFixed(3);
        sheet.style.transform = "scale(" + (0.96 + 0.04 * vis).toFixed(3) + ")";
      });
    }
  }

  function updateLinenScene() {
    var sec = $(".js-linen-scene");
    if (!sec || sec.closest("[hidden]") || reduceMotion) return;

    var deck = $(".linen-deck:not([hidden])", sec);
    if (!deck) return;
    var cards = $$(".js-linen-card", deck);

    cards.forEach(function (card, i) {
      var next = cards[i + 1];
      if (!next) {
        card.style.transform = "scale(1)";
        return;
      }
      var cr = card.getBoundingClientRect();
      var nr = next.getBoundingClientRect();
      var gap = nr.top - cr.top;
      var overlap = 1 - clamp(gap / Math.max(120, cr.height), 0, 1);
      var scale = 1 - overlap * 0.035;
      card.style.transform = "scale(" + scale.toFixed(4) + ")";
    });
  }

  function updateVariableScene(vh) {
    var sec = $(".js-variable-scene");
    if (!sec || sec.closest("[hidden]") || reduceMotion) return;

    var wrap = $(".var-rows:not([hidden])", sec);
    if (!wrap) return;
    var rows = $$(".js-var-row", wrap);
    var eyeY = vh * 0.52;

    rows.forEach(function (row) {
      var r = row.getBoundingClientRect();
      var center = r.top + r.height * 0.5;
      var focus = 1 - smoothstep(vh * 0.06, vh * 0.46, Math.abs(center - eyeY));
      var weight = Math.round(280 + focus * 320);
      row.style.setProperty("--var-wght", String(weight));
      row.style.setProperty("--breath-scale", (0.2 + focus * 0.8).toFixed(3));
      row.style.opacity = (0.32 + 0.68 * focus).toFixed(3);
    });
  }

  function updateGalleryScene(vh) {
    var sec = $(".js-gallery-scene");
    if (!sec || sec.closest("[hidden]") || reduceMotion) return;

    $$(".js-parallax", sec).forEach(function (card) {
      var speed = parseFloat(card.getAttribute("data-speed") || "0.15");
      var r = card.getBoundingClientRect();
      var offset = (r.top + r.height * 0.5 - vh * 0.5) * speed;
      card.style.transform = "translate3d(0, " + offset.toFixed(1) + "px, 0)";
    });
  }

  var scrollIdleTimer = null;

  function updateOnFrame() {
    rafPending = false;
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 40);
    }

    if (siteHeader && activeOpt !== "2") {
      siteHeader.style.removeProperty("--header-logo-color");
    }

    if (activeOpt === "2") updateStickyScene(vh);
    else if (activeOpt === "3") updateWindowScene(vh);
    else if (activeOpt === "4") updateScanScene(vh);
    else if (activeOpt === "5") updateAuraScene(vh);
    else if (activeOpt === "6") updateLinenScene();
    else if (activeOpt === "7") updateVariableScene(vh);
    else if (activeOpt === "8") updateGalleryScene(vh);
  }

  function scheduleScrollUpdate() {
    if (labBar) {
      labBar.classList.add("is-scrolling");
      if (scrollIdleTimer) window.clearTimeout(scrollIdleTimer);
      scrollIdleTimer = window.setTimeout(function () {
        labBar.classList.remove("is-scrolling");
      }, 420);
    }
    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(updateOnFrame);
    }
  }

  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", function () {
    clampCustomPosition();
    scheduleScrollUpdate();
  }, { passive: true });

  /* Indicadores suaves de scroll horizontal en la barra de pestañas (fallback sin scroll-driven CSS) */
  var tabScroller = $(".lab-tablist");
  if (
    tabScroller &&
    tabs.length > 1 &&
    "IntersectionObserver" in window &&
    (!window.CSS || !window.CSS.supports || !window.CSS.supports("(animation-timeline: scroll()) and (animation-range: 0% 100%)"))
  ) {
    var firstTab = tabScroller.firstElementChild;
    var lastTab = tabScroller.lastElementChild;
    var tabEdgeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          tabScroller.classList.toggle(
            entry.target === firstTab ? "more-start" : "more-end",
            entry.intersectionRatio < 1
          );
        });
      },
      { root: tabScroller, threshold: 1, rootMargin: "1px" }
    );
    tabEdgeObserver.observe(firstTab);
    tabEdgeObserver.observe(lastTab);
  }

  /* ------------------------------------------------------------------------
     3b. INTERACCIONES PROPUESTAS MOBILE DE PRÁCTICAS (P1, P2, P3)
     ------------------------------------------------------------------------ */

  function initMobilePracticeCarousels() {
    $$(".pm-carousel").forEach(function (carousel) {
      var track = $(".pm-carousel__track", carousel);
      var slides = $$(".pm-slide", track);
      var prevBtn = $('[data-direction="previous"]', carousel);
      var nextBtn = $('[data-direction="next"]', carousel);
      var markersNav = $(".pm-carousel__markers", carousel);
      var statusEl = $(".pm-carousel__status", carousel);
      if (!track || !slides.length) return;

      var markers = [];
      if (markersNav) {
        markersNav.innerHTML = "";
        slides.forEach(function (slide, idx) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("aria-label", slide.getAttribute("data-marker-name") || "Ir a práctica " + (idx + 1));
          if (idx === 0) btn.setAttribute("aria-current", "true");
          btn.addEventListener("click", function () {
            goToSlide(idx, true);
          });
          markersNav.appendChild(btn);
          markers.push(btn);
        });
      }

      var settledIndex = 0;
      var activeMarkerIndex = 0;
      var pendingTarget = null;
      var scrollRaf = false;
      var fallbackTimer = null;

      function getNearestIndex() {
        var left = track.scrollLeft;
        var best = 0;
        var minDist = Infinity;
        slides.forEach(function (slide, idx) {
          var dist = Math.abs(slide.offsetLeft - left);
          if (dist < minDist) {
            minDist = dist;
            best = idx;
          }
        });
        return best;
      }

      function setActiveMarker(idx) {
        if (idx === activeMarkerIndex) return;
        activeMarkerIndex = idx;
        markers.forEach(function (m, i) {
          if (i === idx) m.setAttribute("aria-current", "true");
          else m.removeAttribute("aria-current");
        });
      }

      function syncControls(idx) {
        var prevDisabled = idx <= 0;
        var nextDisabled = idx >= slides.length - 1;
        if (prevBtn) {
          var prevWasFocused = document.activeElement === prevBtn;
          prevBtn.disabled = prevDisabled;
          if (prevDisabled && prevWasFocused && nextBtn && !nextDisabled) {
            nextBtn.focus();
          }
        }
        if (nextBtn) {
          var nextWasFocused = document.activeElement === nextBtn;
          nextBtn.disabled = nextDisabled;
          if (nextDisabled && nextWasFocused && prevBtn && !prevDisabled) {
            prevBtn.focus();
          }
        }
      }

      function onSettle(announceChange) {
        var idx = getNearestIndex();
        pendingTarget = null;
        setActiveMarker(idx);
        syncControls(idx);
        if (announceChange && idx !== settledIndex && statusEl) {
          statusEl.textContent = "Práctica " + (idx + 1) + " de " + slides.length;
        }
        settledIndex = idx;
      }

      function goToSlide(idx, fromControl) {
        var target = clamp(idx, 0, slides.length - 1);
        pendingTarget = target;
        setActiveMarker(target);
        track.scrollTo({
          left: slides[target].offsetLeft,
          behavior: reduceMotion ? "auto" : "smooth"
        });
        if (reduceMotion && fromControl) {
          onSettle(true);
        }
      }

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          var base = pendingTarget !== null ? pendingTarget : getNearestIndex();
          goToSlide(base - 1, true);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          var base = pendingTarget !== null ? pendingTarget : getNearestIndex();
          goToSlide(base + 1, true);
        });
      }

      track.addEventListener(
        "scroll",
        function () {
          if (pendingTarget === null && !scrollRaf) {
            scrollRaf = true;
            window.requestAnimationFrame(function () {
              scrollRaf = false;
              setActiveMarker(getNearestIndex());
            });
          }
          if (!("onscrollend" in window)) {
            if (fallbackTimer) window.clearTimeout(fallbackTimer);
            fallbackTimer = window.setTimeout(function () {
              onSettle(true);
            }, 140);
          }
        },
        { passive: true }
      );

      if ("onscrollend" in window) {
        track.addEventListener("scrollend", function () {
          onSettle(true);
        });
      }

      syncControls(0);
    });
  }

  function initMobilePracticeViewers() {
    $$("[data-pm-viewer]").forEach(function (viewer) {
      var stage = $("[data-pm-stage-link]", viewer);
      var stageImg = $("[data-pm-stage-img]", viewer);
      var stageName = $("[data-pm-stage-name]", viewer);
      var picks = $$(".pm-viewer__pick", viewer);
      var swapTimer = null;

      picks.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var src = btn.getAttribute("data-src");
          var alt = btn.getAttribute("data-alt") || "";
          var name = btn.getAttribute("data-name") || "";
          var href = btn.getAttribute("data-href") || "../clases/";

          picks.forEach(function (other) {
            var active = other === btn;
            other.setAttribute("aria-pressed", active ? "true" : "false");
            if (other.parentElement) {
              other.parentElement.classList.toggle("is-active", active);
            }
          });

          if (stage) stage.setAttribute("href", href);
          if (stageName) stageName.textContent = name;
          if (!stageImg || !src || stageImg.getAttribute("src") === src) return;

          if (swapTimer) window.clearTimeout(swapTimer);
          if (reduceMotion) {
            stageImg.setAttribute("src", src);
            stageImg.setAttribute("alt", alt);
            return;
          }
          stage.classList.add("is-swapping");
          swapTimer = window.setTimeout(function () {
            stageImg.setAttribute("src", src);
            stageImg.setAttribute("alt", alt);
            stage.classList.remove("is-swapping");
          }, 180);
        });
      });
    });
  }

  /* Fallback de exclusividad para <details name="..."> en navegadores antiguos */
  if (typeof HTMLDetailsElement !== "undefined" && !Object.prototype.hasOwnProperty.call(HTMLDetailsElement.prototype, "name")) {
    document.addEventListener(
      "toggle",
      function (ev) {
        var details = ev.target;
        if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute("name")) return;
        var name = details.getAttribute("name");
        $$('details[name="' + name + '"]').forEach(function (other) {
          if (other !== details) other.open = false;
        });
      },
      { capture: true }
    );
  }

  initMobilePracticeCarousels();
  initMobilePracticeViewers();

  /* ------------------------------------------------------------------------
     4. INICIALIZACIÓN DESDE LA URL (?opcion=p1&pagina=inicio)
     ------------------------------------------------------------------------ */

  var params = new URLSearchParams(window.location.search);
  var initialCtx = params.get("pagina") || "inicio";
  var initialOpt = params.get("opcion") || "p1";

  selectContext(initialCtx);
  selectOption(initialOpt, false);
})();
