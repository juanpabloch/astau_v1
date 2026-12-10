/* ==========================================================================
   ASTAU · Comportamiento
   Todo el contenido está en el HTML; este archivo solo agrega interacción.
   1. Medición  2. Header  3. Menú mobile  4. Apariciones
   5. Índice de prácticas  6. Horarios  7. Video del hero
   ========================================================================== */

(function () {
  "use strict";

  var config = window.ASTAU_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktop = window.matchMedia("(min-width: 64rem)");

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* 0. Layout compartido (Header, Menú y Footer) ------------------------- */

  function initSharedLayout() {
    var body = document.body;
    if (!body || !body.dataset.root) return;

    var root = body.dataset.root === "." ? "" : body.dataset.root.replace(/\/$/, "") + "/";
    var homeHref = root || "./";
    var page = body.dataset.page || "";
    var waHref =
      "https://wa.me/5491137042408?text=Hola%2C%20quiero%20agendar%20una%20pr%C3%A1ctica%20en%20ASTAU.";

    var navItems = [
      // { id: "inicio", label: "Inicio", href: homeHref },
      { id: "clases", label: "Clases", href: root + "clases/" },
      { id: "astau", label: "Astau", href: root + "astau/" },
      { id: "contacto", label: "Contacto", href: "#contacto" }
    ];

    var header = $(".header");
    if (header) {
      var navListHtml = navItems
        .map(function (item) {
          var current = item.id === page ? ' aria-current="page"' : "";
          return '<li><a class="nav__link" href="' + item.href + '"' + current + ">" + item.label + "</a></li>";
        })
        .join("");

      var inlineHeaderLogoSvg =
        '<svg class="header__logo-color" viewBox="50.45 45.86 250.21 333.28" width="93" height="124" role="img" aria-label="ASTAU">' +
        '<mask id="astau-hdr-logo-mask" maskUnits="userSpaceOnUse" x="50.45" y="45.86" width="250.21" height="333.28">' +
        '<path fill="#fff" d="M280.59,210.95c.75,9.28-5.24,23.38-11.3,30.73-12.73,1.67-24.79-1.23-36.01-6.39-9.67-4.44-13.8-12.04-17.64-21.15l-5.34-12.67-5.92-13.95c-6.3-4.18-9.28-9.74-12.04-16.3l-3.13-7.44c-7.91-18.78-7.63-40.68-25.73-59.47l-11.38-11.82c-.93-.97-.84-5.03.19-5.81,3.27-2.49,17.51,1.72,21.88,6.48,4.61,5.04,6.32,10.59,8.66,16.27l11.85,28.78,3.25,7.48c8.83,20.33,19.05,37.58,32,55.45,3.15,4.35,7.67,8.05,11.3,12.04,2.16,2.37,4.23,4.26,6.68,6.16l18.22,14.2c9.73-6.5,4.87-19.51,14.48-22.6Z"/>' +
        '<path fill="#fff" d="M86.91,247.08c-2.47-4.99,8.57-9.66,16.64-18.69l12.31-13.76c4.98-5.57,9-12.87,13.25-19.45l10.51-16.27c-.19-2.99.86-5.62,3.95-6.64,3.16-4.32,5.89-10.43,3.73-15.46-1.81-4.23,1.62-9.2,6.54-9.36,6.85-.22,14.34,5.14,14.14,12.39l-2.72,10.96c-.76,3.08-3.84,7.11-5.49,10.16-9.49,17.47-17.41,21.98-23.14,30.06-8.58,12.11-18.12,21.66-30.96,28.98-5.65,3.21-11,6.86-18.75,7.09Z"/>' +
        '<path fill="#fff" d="M107.43,260.9c11.12,1.64,11.71,9.44,27.13,9.75,6.27.13,12.5,4.53,18.4,5.85l11.03,2.47c4.77,1.07,11.15-.33,16.29-.05,6.02.33,11.33-.67,16.59-3.02,4.23.57,7.21-.94,11.1-2.62,3.46-1.5,7.39-2.61,10.58-4.5l9.37-5.53c2.89-1.7,7.2-3.18,9.36-5.38l4.15-4.23c1.06-1.08,5.25-.1,6.12,1.18,1.46,2.15-.48,6.03-2.59,7.08l-14.91,7.41-11.86,6.5c-3.17,1.74-10.16,2.22-14.31,3.46-4.86,1.45-10.31,3.76-14.93,4.06l-16.09,1.07c-11.63.77-21.86-1.66-32.52-5.05-6.85-2.18-13.55-4.27-19.39-8.64-5.28-2.17-9.78-4.51-13.52-9.79Z"/>' +
        '<path fill="#fff" d="M97.96,106.7l.45,3.33c-5.22,11.58-18.07,16.72-15.76,28.27l-4.66,10.15c-1.82,3.97-2.87,8.93-4.41,12.8-2.28,5.75-3.12,9.67-2.77,15.94.96,16.93,4.26,34.27,11.96,49.46,1.99,3.94,3.33,7.12,2.03,11.61-7.58-4.05-9.56-10.51-12.09-17.46-5.91-16.24-9.15-44.82-5-60.51,5.72-21.63,13.84-39.09,30.23-53.58Z"/>' +
        '<path fill="#fff" d="M280.15,201.46c.12-.02.8-8.9-.4-18.72l-2.34-19.21c-.56-4.58-2.51-8.63-4.29-12.76l-4-9.27c-5.45-12.63-14.71-22.31-25.14-31.33-4.41-3.81-8.48-8.07-9.36-14.21,11.31,3.29,18.18,11.81,23.66,21.41l6.83,6.63c3.64,6.96,7.86,13.03,10.95,19.97,4.04,9.04,6.62,19.04,8.08,29.07,1.23,8.43-1.27,27.97-2.37,28.15l-1.64.27Z"/>' +
        '<path fill="#fff" d="M98.41,110.03l-.45-3.33c3.07-2.71,6.1-7.22,9.44-9.82,3.61-2.81,6.32-4.78,9.71-7.85,9.75-8.83,16.52-6.24,15.08-4.12-.73,1.07-8.9,5.3-17.17,11.83l-8.2,6.48-8.41,6.81Z"/>' +
        '<path fill="#fff" d="M189,79.01c-4.58-.68-9.49-1.04-13.69-1.44-1.94-7.03,23.27-3.79,29.82,3.83l-16.13-2.39Z"/>' +
        '<path fill="#fff" d="M222.21,90.03c-3.19-.08-7.24-2.14-10.54-5.12,3.29-2.87,9.49-1.36,10.54,5.12Z"/>' +
        '<path fill="#fff" d="M92.72,361.51c-2.42-4.23.25-9.63,4.75-10.04l9.67-.88c-.06-1.75-2.22-4.69-4.14-5.05-4.87-.9-5.96,6.51-10.77,3.15,1.4-4.9,5.17-6.92,8.9-7.16,3.62-.23,9.98,1.1,10.1,5.89l.44,17.39-5.48-1.7c-3.74,2.3-10.41,3.77-13.47-1.6ZM106.99,354.41l-7.31.23c-.92.03-2.48,1.47-2.76,2.32-.21.64.31,2.85.84,3.27,1.22.99,5.34.87,6.58-.25,1.16-1.06,2.2-3.65,2.65-5.58Z"/>' +
        '<path fill="#fff" d="M143.5,364.61c-5.91,1.76-12.15-.29-13.53-6.57,3.55-2.37,4.72.84,9.36,3.25,1.07.55,4.71-1.77,4.47-2.95-1.02-5.01-13.17-2.43-13.1-10.01.04-3.78,3.26-6.36,7.07-6.76,4.74-.49,9.73,1.22,10.06,6.69-3.88,1.76-4.31-1.61-9.63-3.02-.98-.26-3.21,3.14-2.34,3.73,5.19,3.51,12.09,1.95,12.99,8.11.45,3.07-1.78,6.46-5.34,7.52Z"/>' +
        '<path fill="#fff" d="M252.81,342.5l4.28-.26-.03,22.32c-.99.09-2.92.32-3.27-.18l-1.54-2.24c-2.03,1.93-5.51,3.12-8.31,3-2.32-.1-6.66-2.86-6.75-5.58l-.55-17.26,4.55.03.5,15.36c.05,1.59,3.65,3.62,5.17,3.47,1.75-.17,5.21-2.61,5.3-4.53l.66-14.14Z"/>' +
        '<path fill="#fff" d="M173.64,357.56c-.03,4.26,6.17,1.71,6.51,4.52.15,1.29-1.6,3.18-2.69,2.96-2.52-.51-5.16-1.15-6.42-1.93s-2.09-3.95-2.11-5.52l-.16-10.69-3.57-1.37c-.67-.26-.63-2.58.02-2.87l3.32-1.51c.89-.4.26-4.43,1.22-4.43h3.67s1.03,5.15,1.03,5.15c.2.99,3.16.3,5.05,0l.64,4.21-6.43.4-.08,11.1Z"/>' +
        '<path fill="#fff" d="M211.28,362.73l-3.38-1.19c2.94-1.64,4.72-4.09,4.65-7.08l-.08-3.42c-.03-1.33-.53-3.74-1.47-4.64-4.16-3.99-7.62,4.59-12.76,2.96,1.09-5.62,4.49-7.19,8.45-7.74,3.13-.43,9.37.55,10.15,4.59,1.21,6.18.81,11.96.75,18.79l-6.32-2.26ZM213.58,358.6l.18,3.06c.02.42,1.74-.19,1.75-.6l.06-2.09c.01-.42-2.01-.79-1.99-.37Z"/>' +
        '<path fill="#fff" d="M212.46,351.04l.08,3.42c-2.58-.24-6.85.05-9.05,1.44-.97.61-.3,4.29.78,4.6l3.62,1.04,3.38,1.19c-1.47,1.76-4.95,2.82-7.6,2.3-3.83-.75-5.9-3.69-5.99-7.11-.06-2.17,2.78-6.21,5.19-6.4l9.59-.48ZM209.66,352.03l-.53.53.53.53.53-.53-.53-.53Z"/>' +
        '<path fill="#000" d="M106.99,354.41c-.45,1.93-1.49,4.52-2.65,5.58-1.23,1.13-5.36,1.24-6.58.25-.53-.43-1.05-2.63-.84-3.27.28-.86,1.84-2.29,2.76-2.32l7.31-.23Z"/>' +
        '<path fill="#000" d="M212.54,354.46c.07,2.99-1.71,5.44-4.65,7.08l-3.62-1.04c-1.09-.31-1.75-4-.78-4.6,2.21-1.39,6.47-1.68,9.05-1.44Z"/>' +
        '<path fill="#fff" d="M213.58,358.6c-.02-.42,2-.04,1.99.37l-.06,2.09c-.01.41-1.72,1.02-1.75.6l-.18-3.06Z"/>' +
        '<polygon fill="#fff" points="209.66 352.03 210.19 352.57 209.66 353.1 209.12 352.57 209.66 352.03"/>' +
        "</mask>" +
        '<rect x="50.45" y="45.86" width="250.21" height="333.28" fill="currentColor" mask="url(#astau-hdr-logo-mask)"/>' +
        "</svg>";

      header.innerHTML =
        '<div class="wrap header__inner">' +
        '<a class="header__logo" href="' + homeHref + '" aria-label="ASTAU, ir al inicio">' +
        inlineHeaderLogoSvg +
        '<img class="header__logo-light" src="' + root + 'assets/brand/logo-negativo.svg" alt="" width="93" height="124">' +
        "</a>" +
        '<nav class="nav" aria-label="Principal">' +
        '<ul class="nav__list">' + navListHtml + "</ul>" +
        "</nav>" +
        '<div class="header__cta">' +
        '<a class="btn btn--small" href="' + waHref + '" target="_blank" rel="noopener" data-track="clic_whatsapp" data-ubicacion="header">' +
        '<svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/>' +
        '<path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>' +
        "</svg>" +
        "<span>Agendá tu práctica</span>" +
        "</a>" +
        "</div>" +
        '<button class="menu-toggle" type="button" data-menu-open aria-expanded="false" aria-controls="menu">Menú</button>' +
        "</div>";
    }

    var menu = $("#menu");
    if (menu) {
      var menuListHtml = navItems
        .map(function (item) {
          var current = item.id === page ? ' aria-current="page"' : "";
          return '<li><a class="menu__link" href="' + item.href + '"' + current + ">" + item.label + "</a></li>";
        })
        .join("");

      menu.innerHTML =
        '<div class="menu__top">' +
        '<a class="header__logo" href="' + homeHref + '" aria-label="ASTAU, ir al inicio">' +
        '<img src="' + root + 'assets/brand/logo-color.svg" alt="ASTAU" width="93" height="124">' +
        "</a>" +
        '<button class="menu-toggle" type="button" data-menu-close>Cerrar</button>' +
        "</div>" +
        '<ul class="menu__list">' + menuListHtml + "</ul>" +
        '<div class="menu__foot">' +
        '<a class="btn" href="' + waHref + '" target="_blank" rel="noopener" data-track="clic_whatsapp" data-ubicacion="menu">' +
        '<svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/>' +
        '<path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>' +
        "</svg>" +
        "<span>Agendá tu práctica</span>" +
        "</a>" +
        //"<p>Austria 2272, 1° A, Recoleta, CABA</p>" +
        "</div>";

      var mobileCta = $("[data-mobile-cta]");
      if (!mobileCta) {
        mobileCta = document.createElement("div");
        mobileCta.className = "mobile-cta";
        mobileCta.setAttribute("data-mobile-cta", "");
        menu.insertAdjacentElement("afterend", mobileCta);
      }
      mobileCta.innerHTML =
        '<a class="mobile-cta__btn" href="' + waHref + '" target="_blank" rel="noopener" data-track="clic_whatsapp" data-ubicacion="cta_mobile">' +
        '<svg class="mobile-cta__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/>' +
        '<path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>' +
        "</svg>" +
        "<span>Agendá tu práctica</span>" +
        "</a>";
    }

    var footer = $("#contacto.footer");
    if (footer) {
      var footerLogo =
        page === "clases"
          ? "logo-blanco.svg"
          : page === "inicio"
            ? "logo-negativo.svg"
            : page === "astau"
              ? "logo-oscuro.svg"
              : "logo-color.svg";
      footer.innerHTML =
        '<div class="wrap">' +
        '<div class="grid footer__grid">' +
        '<div class="footer__logo">' +
        '<img src="' + root + "assets/brand/" + footerLogo + '" alt="ASTAU" width="120" height="160" loading="lazy">' +
        "</div>" +
        '<div class="footer__col">' +
        '<h2 class="label">Sala</h2>' +
        "<p>Nuestra sala está equipada con elementos de la más alta calidad para acompañar tu práctica.</p>" +
        "</div>" +
        '<div class="footer__col">' +
        '<h2 class="label">Ubicación</h2>' +
        '<p class="footer__item">' +
        '<a class="footer__address" href="https://maps.app.goo.gl/wTtZTwhwu7xZctVu7" target="_blank" rel="noopener" data-track="clic_maps" aria-label="Austria 2272, 1° A, Recoleta, CABA — abrir en Google Maps">' +
        '<svg class="footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/>' +
        '<circle cx="12" cy="11" r="2.2"/>' +
        "</svg>" +
        "<span>Austria 2272, 1° A<br>Recoleta, CABA</span>" +
        "</a>" +
        "</p>" +
        "</div>" +
        '<div class="footer__col">' +
        '<h2 class="label">Contacto</h2>' +
        '<p><a href="' + waHref + '" target="_blank" rel="noopener" data-track="clic_whatsapp" data-ubicacion="footer">' +
        '<svg class="footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/>' +
        '<path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>' +
        "</svg>" +
        "<span>+54 9 11 3704 2408</span>" +
        "</a></p>" +
        '<p><a href="https://www.instagram.com/astau.yogastudio/" target="_blank" rel="noopener" data-track="clic_instagram">' +
        '<svg class="footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="3" width="18" height="18" rx="5"/>' +
        '<circle cx="12" cy="12" r="4"/>' +
        '<circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/>' +
        "</svg>" +
        "<span>@astau.yogastudio</span>" +
        "</a></p>" +
        '<p><a href="mailto:astauyogastudio@gmail.com" data-track="clic_mail">' +
        '<svg class="footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="5" width="18" height="14" rx="2"/>' +
        '<path d="m3 7 9 6 9-6"/>' +
        "</svg>" +
        "<span>astauyogastudio@gmail.com</span>" +
        "</a></p>" +
        "</div>" +
        "</div>" +
        '<div class="site-footer__bottom">' +
        "<p>© 2026 ASTAU Yoga Studio · Recoleta, Buenos Aires.</p>"
        //'<p class="site-footer__mantra">Menos escuela, más experiencia · Menos doctrina, más exploración · Menos autoridad, más guía.</p>' +
        "</div>" +
        "</div>";
    }
  }

  /* 1. Medición ---------------------------------------------------------- */

  var analytics = config.analytics || {};

  function loadScript(src, attrs) {
    var s = document.createElement("script");
    s.defer = true;
    s.src = src;
    Object.keys(attrs || {}).forEach(function (key) {
      s.setAttribute(key, attrs[key]);
    });
    document.head.appendChild(s);
  }

  function initAnalytics() {
    if (!analytics.provider || !analytics.siteId) return;

    if (analytics.provider === "plausible") {
      window.plausible =
        window.plausible ||
        function () {
          (window.plausible.q = window.plausible.q || []).push(arguments);
        };
      loadScript(analytics.src || "https://plausible.io/js/script.js", {
        "data-domain": analytics.siteId
      });
    } else if (analytics.provider === "umami" && analytics.src) {
      loadScript(analytics.src, { "data-website-id": analytics.siteId });
    } else if (analytics.provider === "ga4") {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", analytics.siteId);
      loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(analytics.siteId));
    }
  }

  function track(name, props) {
    props = props || {};
    try {
      if (analytics.provider === "plausible" && window.plausible) {
        window.plausible(name, { props: props });
      } else if (analytics.provider === "umami" && window.umami) {
        window.umami.track(name, props);
      } else if (analytics.provider === "ga4" && window.gtag) {
        window.gtag("event", name, props);
      }
    } catch (error) {
      /* La medición nunca debe romper la navegación. */
    }
  }

  function initTracking() {
    document.addEventListener("click", function (event) {
      var el = event.target.closest("[data-track]");
      if (!el) return;
      var props = {};
      if (el.dataset.ubicacion) props.ubicacion = el.dataset.ubicacion;
      if (el.dataset.practica) props.practica = el.dataset.practica;
      track(el.dataset.track, props);
    });
  }

  /* 2. Header ------------------------------------------------------------ */

  function initHeader() {
    var header = $(".header");
    if (!header) return;
    if ($(".page-head__media img, .page-head__media video")) {
      header.classList.add("header--over");
    }
    var ticking = false;

    function update() {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 8);
      header.classList.remove("is-hidden");
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* 3. Menú mobile ------------------------------------------------------- */

  function initMenu() {
    var menu = $("#menu");
    var openBtn = $(".menu-toggle[data-menu-open]");
    var closeBtn = $(".menu-toggle[data-menu-close]");
    if (!menu || !openBtn || !closeBtn) return;

    function setOpen(open) {
      menu.classList.toggle("is-open", open);
      openBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("menu-open", open);
      if (open) {
        closeBtn.focus();
      } else {
        openBtn.focus();
      }
    }

    openBtn.addEventListener("click", function () {
      setOpen(true);
    });

    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });

    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        menu.classList.remove("is-open");
        openBtn.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!menu.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      var focusable = $$("a[href], button", menu);
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    desktop.addEventListener("change", function (event) {
      if (event.matches && menu.classList.contains("is-open")) setOpen(false);
    });
  }

  function initMobileCta() {
    var cta = $("[data-mobile-cta]");
    if (!cta) return;

    var footer = $("#contacto");
    var hasHero = !!$(".hero, .page-head");
    var footerVisible = false;
    var ticking = false;

    function syncVisibility() {
      ticking = false;
      if (desktop.matches) {
        cta.classList.remove("is-visible");
        return;
      }

      var threshold = hasHero ? Math.min(140, (window.innerHeight || 700) * 0.18) : 0;
      var pastHeroStart = window.scrollY > threshold;
      var hasFocus = cta.contains(document.activeElement);
      var show = (pastHeroStart && !footerVisible) || hasFocus;

      cta.classList.toggle("is-visible", show);
    }

    function requestSync() {
      if (!ticking) {
        window.requestAnimationFrame(syncVisibility);
        ticking = true;
      }
    }

    if (footer && "IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            footerVisible = entry.isIntersecting;
          });
          requestSync();
        },
        { threshold: 0.05 }
      );
      observer.observe(footer);
    }

    window.addEventListener("scroll", requestSync, { passive: true });
    window.addEventListener("resize", requestSync, { passive: true });
    desktop.addEventListener("change", requestSync);

    syncVisibility();
  }

  /* 4. Apariciones ------------------------------------------------------- */

  function initManifesto() {
    var manifesto = $('[aria-labelledby="manifiesto-titulo"]');
    if (!manifesto || reduceMotion) return;

    var lines = $$(".manifesto__world, .manifesto__practice, .manifesto__statement", manifesto);
    var cta = $(".manifesto__cta", manifesto);
    if (!lines.length) return;

    var delay = 40;      /* Espera inicial antes de la 1ª frase (ms) */
    var step = 900;       /* Tiempo entre el inicio de una frase y la siguiente (ms) */
    var duration = 1800;  /* Duración del recorrido/desenfoque de cada frase (ms) */

    manifesto.style.setProperty("--line-duration", duration + "ms");

    lines.forEach(function (line, index) {
      if (index > 0) {
        delay += step;
      }
      line.style.setProperty("--line-delay", delay + "ms");
    });

    if (cta) {
      cta.style.setProperty("--cta-delay", delay + step + "ms");
    }

    if (!("IntersectionObserver" in window)) {
      manifesto.classList.add("is-visible");
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            window.requestAnimationFrame(function () {
              manifesto.classList.add("is-visible");
            });
            observer.unobserve(manifesto);
          }
        });
      },
      { rootMargin: "0px 0px -22% 0px", threshold: 0.15 }
    );

    observer.observe(manifesto);
  }

  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* 5. Índice de prácticas (Inicio) -------------------------------------- */

  function initIndexPreview() {
    var preview = $(".index__preview");
    if (!preview) return;
    var img = $("img", preview);
    var links = $$(".index__link[data-preview]");
    var timer;

    function show(link) {
      var src = link.dataset.preview;
      if (!src || img.getAttribute("src") === src) return;
      window.clearTimeout(timer);
      preview.classList.add("is-swapping");
      timer = window.setTimeout(
        function () {
          img.setAttribute("src", src);
          img.setAttribute("alt", link.dataset.previewAlt || "");
          preview.classList.remove("is-swapping");
        },
        reduceMotion ? 0 : 180
      );
    }

    links.forEach(function (link) {
      link.addEventListener("mouseenter", function () {
        if (desktop.matches) show(link);
      });
      link.addEventListener("focus", function () {
        if (desktop.matches) show(link);
      });
    });
  }

  function initIndexCarousel() {
    var root = $("[data-index-carousel]");
    if (!root) return;

    var track = $(".index", root);
    var slides = $$(".index__item", track);
    var prevBtn = $('[data-direction="previous"]', root);
    var nextBtn = $('[data-direction="next"]', root);
    var markersNav = $(".index__markers", root);
    var statusEl = $(".index__status", root);
    if (!track || !slides.length) return;

    var markers = [];
    if (markersNav) {
      markersNav.replaceChildren();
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
        var prevFocused = document.activeElement === prevBtn;
        prevBtn.disabled = prevDisabled;
        if (prevDisabled && prevFocused && nextBtn && !nextDisabled) {
          nextBtn.focus();
        }
      }
      if (nextBtn) {
        var nextFocused = document.activeElement === nextBtn;
        nextBtn.disabled = nextDisabled;
        if (nextDisabled && nextFocused && prevBtn && !prevDisabled) {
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
      var target = Math.max(0, Math.min(slides.length - 1, idx));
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
        if (desktop.matches) return;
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
        if (!desktop.matches) onSettle(true);
      });
    }

    syncControls(0);
  }

  /* 6. Horarios (JSON + interacción) ------------------------------------- */

  var DIAS_META = [
    { id: "lunes", label: "Lunes", lower: "lunes" },
    { id: "martes", label: "Martes", lower: "martes" },
    { id: "miercoles", label: "Miércoles", lower: "miércoles" },
    { id: "jueves", label: "Jueves", lower: "jueves" },
    { id: "viernes", label: "Viernes", lower: "viernes" },
    { id: "sabado", label: "Sábado", lower: "sábado" }
  ];

  var BANDAS_META = [
    { id: "manana", label: "Mañana" },
    { id: "tarde", label: "Tarde" },
    { id: "noche", label: "Noche" }
  ];

  var PRACTICAS_NOMBRES = {
    "ashtanga": "Ashtanga",
    "yin-yoga": "Yin Yoga",
    "hatha-yoga": "Hatha Yoga",
    "yoga-terapia": "Yoga Terapia",
    "yoga-embarazo": "Yoga & Embarazo",
    "yoga-maternidad": "Yoga & Maternidad",
    "meditacion": "Meditación"
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function getBandForTime(hora, explicitBand) {
    if (explicitBand) return explicitBand;
    var h = parseInt(String(hora || "0").split(":")[0], 10);
    if (h < 13) return "manana";
    if (h < 18) return "tarde";
    return "noche";
  }

  function timeToMinutes(hora) {
    var parts = String(hora || "0:0").split(":");
    return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
  }

  function assignBandSlotRows(yogaItems) {
    var bandRowCounts = {};
    BANDAS_META.forEach(function (banda) {
      var items = yogaItems
        .filter(function (item) {
          return getBandForTime(item.inicio, item.banda) === banda.id;
        })
        .slice()
        .sort(function (a, b) {
          return timeToMinutes(a.inicio) - timeToMinutes(b.inicio);
        });

      var clusters = [];
      items.forEach(function (item) {
        var startMin = timeToMinutes(item.inicio);
        var placed = false;

        for (var i = 0; i < clusters.length; i++) {
          if (clusters[i].exactTimes[item.inicio] && !clusters[i].days[item.dia]) {
            clusters[i].days[item.dia] = true;
            item._slotRow = i + 1;
            placed = true;
            break;
          }
        }
        if (placed) return;

        var prevMaxRowForDay = 0;
        clusters.forEach(function (cl, idx) {
          if (cl.days[item.dia]) prevMaxRowForDay = idx + 1;
        });

        for (var j = prevMaxRowForDay; j < clusters.length; j++) {
          var cl = clusters[j];
          if (!cl.days[item.dia] && Math.abs(startMin - cl.anchorMin) <= 60) {
            cl.days[item.dia] = true;
            cl.exactTimes[item.inicio] = true;
            item._slotRow = j + 1;
            placed = true;
            break;
          }
        }

        if (!placed) {
          var newCluster = {
            anchorMin: startMin,
            exactTimes: {},
            days: {}
          };
          newCluster.exactTimes[item.inicio] = true;
          newCluster.days[item.dia] = true;
          clusters.push(newCluster);
          item._slotRow = clusters.length;
        }
      });

      bandRowCounts[banda.id] = Math.max(1, clusters.length);
    });
    return bandRowCounts;
  }

  function renderHorarios(data, ui) {
    if (!data || !data.horarios || !ui) return;
    var whatsapp = data.whatsapp || "5491137042408";
    var horarios = data.horarios;
    var sched = $(".sched", ui);

    if (sched && Array.isArray(horarios.yoga)) {
      sched.replaceChildren();
      var bandRowCounts = assignBandSlotRows(horarios.yoga);
      var nextGridRow = 2;
      BANDAS_META.forEach(function (banda) {
        var span = bandRowCounts[banda.id] || 1;
        sched.style.setProperty("--row-" + banda.id, nextGridRow + " / span " + span);
        nextGridRow += span;
      });

      DIAS_META.forEach(function (diaMeta) {
        var daySection = el("section", "day");
        daySection.setAttribute("data-dia", diaMeta.id);
        daySection.setAttribute("aria-labelledby", "dia-" + diaMeta.id);

        var h4 = el("h4", "day__name", diaMeta.label);
        h4.id = "dia-" + diaMeta.id;
        daySection.appendChild(h4);

        var dayItems = horarios.yoga.filter(function (item) {
          return item.dia === diaMeta.id;
        });

        BANDAS_META.forEach(function (banda) {
          var bandItems = dayItems
            .filter(function (item) {
              return getBandForTime(item.inicio, item.banda) === banda.id;
            })
            .sort(function (a, b) {
              return String(a.inicio).localeCompare(String(b.inicio));
            });

          if (!bandItems.length) {
            var emptyBand = el("div", "band is-empty");
            emptyBand.setAttribute("data-banda", banda.id);
            daySection.appendChild(emptyBand);
            return;
          }

          var bandDiv = el("div", "band");
          bandDiv.setAttribute("data-banda", banda.id);
          bandDiv.appendChild(el("h5", "band__name", banda.label));

          var ul = el("ul");
          bandItems.forEach(function (item) {
            var nombre = item.nombre || PRACTICAS_NOMBRES[item.practica] || item.practica;
            var li = el("li", "slot");
            li.setAttribute("data-practica", item.practica);
            li.setAttribute("data-hora", item.inicio);
            li.style.setProperty("--slot-row", String(item._slotRow || 1));

            var msg = "Hola, quiero consultar por " + nombre + ", " + diaMeta.lower + " " + item.inicio + ".";
            var a = el("a", "slot__link");
            a.href = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(msg);
            a.target = "_blank";
            a.rel = "noopener";
            a.setAttribute("data-track", "clic_whatsapp");
            a.setAttribute("data-ubicacion", "horarios");
            a.setAttribute("data-practica", item.practica);

            var timeSpan = el("span", "slot__time");
            timeSpan.appendChild(el("time", "", item.inicio));
            timeSpan.appendChild(document.createTextNode("–"));
            timeSpan.appendChild(el("time", "", item.fin));
            a.appendChild(timeSpan);

            a.appendChild(el("span", "slot__name", nombre));
            if (item.guia) {
              a.appendChild(el("span", "slot__info", item.guia));
            }
            if (item.nota) {
              a.appendChild(el("span", "slot__note", item.nota));
            }

            var ctaSpan = el("span", "slot__cta", "Consultar");
            ctaSpan.appendChild(el("span", "sr-only", " por WhatsApp, " + diaMeta.lower + " " + item.inicio));
            a.appendChild(ctaSpan);

            li.appendChild(a);
            ul.appendChild(li);
          });

          bandDiv.appendChild(ul);
          daySection.appendChild(bandDiv);
        });

        sched.appendChild(daySection);
      });
    }

    var notesEl = $(".sched__notes", ui);
    if (notesEl && (Array.isArray(horarios.notas) || horarios.actualizado)) {
      notesEl.replaceChildren();
      (horarios.notas || []).forEach(function (nota) {
        notesEl.appendChild(el("p", "", nota));
      });
      if (horarios.actualizado) {
        notesEl.appendChild(el("p", "", "Horarios actualizados: " + horarios.actualizado + "."));
      }
    }

    var med = horarios.meditacion;
    if (med) {
      var medSlots = $(".med__slots", ui);
      if (medSlots && Array.isArray(med.clases)) {
        medSlots.replaceChildren();
        med.clases.forEach(function (item) {
          var li = el("li", "slot");
          li.setAttribute("data-practica", "meditacion");
          li.setAttribute("data-hora", item.inicio);
          li.appendChild(el("span", "med__day", item.dia));

          var timeSpan = el("span", "slot__time");
          timeSpan.appendChild(el("time", "", item.inicio));
          timeSpan.appendChild(document.createTextNode(" a "));
          timeSpan.appendChild(el("time", "", item.fin));
          li.appendChild(timeSpan);

          li.appendChild(el("span", "slot__name", item.nombre || "Meditación"));
          if (item.info) {
            li.appendChild(el("span", "slot__info", item.info));
          }
          medSlots.appendChild(li);
        });
      }

      var medCopy = $(".med__copy", ui);
      if (medCopy && (Array.isArray(med.descripcion) || med.cta)) {
        medCopy.replaceChildren();
        (med.descripcion || []).forEach(function (par) {
          medCopy.appendChild(el("p", "", par));
        });
        if (med.cta && med.cta.texto) {
          var pCta = el("p");
          var aCta = el("a", "link", med.cta.texto);
          var waMsg = med.cta.mensajeWhatsapp || "Hola, quiero saber las fechas de meditación de este mes.";
          aCta.href = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(waMsg);
          aCta.target = "_blank";
          aCta.rel = "noopener";
          aCta.setAttribute("data-track", "clic_whatsapp");
          aCta.setAttribute("data-ubicacion", "meditacion");
          aCta.setAttribute("data-practica", "meditacion");
          pCta.appendChild(aCta);
          medCopy.appendChild(pCta);
        }
      }
    }
  }

  function downloadScheduleImage(ui, data) {
    if (data && data.horarios && data.horarios.archivoDescarga) {
      var directLink = document.createElement("a");
      directLink.href = data.horarios.archivoDescarga;
      directLink.setAttribute("download", "");
      directLink.target = "_blank";
      directLink.rel = "noopener";
      document.body.appendChild(directLink);
      directLink.click();
      directLink.remove();
      return;
    }

    try {
      var canvas = document.createElement("canvas");
      var width = 1600;
      var height = 1180;
      canvas.width = width;
      canvas.height = height;
      var ctx = canvas.getContext("2d");
      if (!ctx) {
        window.print();
        return;
      }

      var font = '"DM Sans", system-ui, -apple-system, sans-serif';
      var padX = 72;
      var padY = 64;

      /* Fondo cálido ASTAU */
      ctx.fillStyle = "#eeeae4";
      ctx.fillRect(0, 0, width, height);

      /* Encabezado */
      ctx.fillStyle = "#5b2e44";
      ctx.font = "500 18px " + font;
      ctx.fillText("ASTAU · YOGA & MEDITACIÓN", padX, padY + 18);

      ctx.fillStyle = "#383838";
      ctx.font = "400 44px " + font;
      ctx.fillText("Horarios", padX, padY + 72);

      var notes = $$(".sched__notes p", ui).map(function (p) {
        return p.textContent.trim();
      });
      var updatedNote = notes.find(function (t) {
        return /actualizados/i.test(t);
      });
      if (updatedNote) {
        ctx.fillStyle = "#7d776f";
        ctx.font = "400 18px " + font;
        ctx.textAlign = "right";
        ctx.fillText(updatedNote, width - padX, padY + 70);
        ctx.textAlign = "left";
      }

      /* Grilla de 6 días alineada por fila horaria */
      var dayEls = $$(".sched .day", ui);
      var cols = Math.max(dayEls.length, 1);
      var colGap = 18;
      var gridTop = padY + 116;
      var colW = (width - padX * 2 - colGap * (cols - 1)) / cols;
      var maxY = gridTop;
      var rowH = 118;
      var rowGapPx = 12;
      var bandGapPx = 18;

      var bandMaxRows = { manana: 1, tarde: 1, noche: 1 };
      dayEls.forEach(function (dayEl) {
        BANDAS_META.forEach(function (b) {
          var bandEl = $('.band[data-banda="' + b.id + '"]', dayEl);
          if (!bandEl) return;
          $$(".slot", bandEl).forEach(function (s, idx) {
            var r = parseInt(s.style.getPropertyValue("--slot-row"), 10) || idx + 1;
            if (r > bandMaxRows[b.id]) bandMaxRows[b.id] = r;
          });
        });
      });

      var bandTopOffsets = {};
      var runningY = gridTop + 44;
      BANDAS_META.forEach(function (b, bIdx) {
        if (bIdx > 0) runningY += bandGapPx;
        bandTopOffsets[b.id] = runningY;
        runningY += bandMaxRows[b.id] * (rowH + rowGapPx) - rowGapPx;
      });
      maxY = runningY;

      dayEls.forEach(function (dayEl, idx) {
        var x = padX + idx * (colW + colGap);
        var dayTitle = ($(".day__name", dayEl) ? $(".day__name", dayEl).textContent : "").trim().toUpperCase();

        ctx.fillStyle = "#383838";
        ctx.font = "500 15px " + font;
        ctx.fillText(dayTitle, x, gridTop + 14);

        ctx.strokeStyle = "#383838";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, gridTop + 28);
        ctx.lineTo(x + colW, gridTop + 28);
        ctx.stroke();

        BANDAS_META.forEach(function (b) {
          var bandEl = $('.band[data-banda="' + b.id + '"]', dayEl);
          if (!bandEl) return;
          $$(".slot", bandEl).forEach(function (slotEl, sIdx) {
            var r = parseInt(slotEl.style.getPropertyValue("--slot-row"), 10) || sIdx + 1;
            var y = bandTopOffsets[b.id] + (r - 1) * (rowH + rowGapPx);
            var timeTxt = ($(".slot__time", slotEl) ? $(".slot__time", slotEl).textContent : "").trim();
            var nameTxt = ($(".slot__name", slotEl) ? $(".slot__name", slotEl).textContent : "").trim();
            var infoTxt = ($(".slot__info", slotEl) ? $(".slot__info", slotEl).textContent : "").trim();
            var noteTxt = ($(".slot__note", slotEl) ? $(".slot__note", slotEl).textContent : "").trim();
            var cardH = rowH;

            ctx.fillStyle = "#f7f4ef";
            ctx.fillRect(x, y, colW, cardH);
            ctx.strokeStyle = "#d4cdc4";
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, colW - 1, cardH - 1);

            ctx.fillStyle = "#7d776f";
            ctx.font = "500 15px " + font;
            ctx.fillText(timeTxt, x + 14, y + 26);

            ctx.fillStyle = "#383838";
            ctx.font = "500 18px " + font;
            ctx.fillText(nameTxt, x + 14, y + 54);

            if (infoTxt) {
              ctx.fillStyle = "#5b2e44";
              ctx.font = "400 15px " + font;
              ctx.fillText(infoTxt, x + 14, y + 80);
            }

            if (noteTxt) {
              ctx.fillStyle = "#7d776f";
              ctx.font = "400 13px " + font;
              ctx.fillText(noteTxt, x + 14, y + 103);
            }
          });
        });
      });

      /* Meditación */
      var medY = Math.max(maxY + 28, height - 240);
      var medSlots = $$(".med__slots .slot", ui);
      if (medSlots.length) {
        ctx.strokeStyle = "#c0b8b1";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, medY);
        ctx.lineTo(width - padX, medY);
        ctx.stroke();

        ctx.fillStyle = "#5b2e44";
        ctx.font = "500 15px " + font;
        ctx.fillText("MEDITACIÓN · DOS VECES AL MES", padX, medY + 34);

        var medLine = medSlots
          .map(function (s) {
            var d = ($(".med__day", s) ? $(".med__day", s).textContent : "").trim();
            var t = ($(".slot__time", s) ? $(".slot__time", s).textContent : "").trim();
            var i = ($(".slot__info", s) ? $(".slot__info", s).textContent : "").trim();
            return d + " " + t + (i ? " (" + i + ")" : "");
          })
          .join("   ·   ");

        ctx.fillStyle = "#383838";
        ctx.font = "400 19px " + font;
        ctx.fillText(medLine, padX, medY + 68);
      }

      /* Notas y pie */
      var generalNotes = notes.filter(function (t) {
        return !/actualizados/i.test(t);
      });
      if (generalNotes.length) {
        ctx.fillStyle = "#7d776f";
        ctx.font = "400 15px " + font;
        ctx.fillText(generalNotes[0], padX, height - 88);
      }

      ctx.fillStyle = "#7d776f";
      ctx.font = "400 15px " + font;
      ctx.fillText("Austria 2272, 1° A, Recoleta, CABA · +54 9 11 3704 2408 · @astau.yogastudio", padX, height - 52);

      var url = canvas.toDataURL("image/png");
      var link = document.createElement("a");
      link.href = url;
      link.download = "horarios-astau.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      window.print();
    }
  }

  function setupScheduleUI(ui, data) {
    if (!ui) return;

    /* Descarga de horarios */
    var downloadBtn = $("[data-download-schedule]", ui);
    if (downloadBtn) {
      downloadBtn.addEventListener("click", function () {
        downloadScheduleImage(ui, data);
      });
    }

    /* Pestañas Yoga / Meditación */
    var tabs = $$('[role="tab"]', ui);
    var panels = $$('[role="tabpanel"]', ui);

    function selectTab(tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.setAttribute("tabindex", selected ? "0" : "-1");
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.id !== tab.getAttribute("aria-controls");
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        selectTab(tab, false);
        track("horarios_pestana", { pestana: tab.textContent.trim() });
      });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          selectTab(next, true);
        }
      });
    });

    if (tabs.length) selectTab(tabs[0], false);

    /* Grilla semanal y barra de progreso horizontal (mobile) */
    var sched = $(".sched", ui);
    var days = $$(".day", sched);
    var scrollBar = $(".sched__scrollbar", ui);
    var scrollThumb = $(".sched__scrollbar-thumb", ui);
    var order = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

    var today = order[new Date().getDay()];
    days.forEach(function (day) {
      day.classList.toggle("is-today", day.dataset.dia === today);
    });

    function updateScrollIndicator() {
      if (!sched || !scrollBar || !scrollThumb) return;
      var maxScroll = sched.scrollWidth - sched.clientWidth;
      if (maxScroll <= 2) {
        scrollBar.hidden = true;
        return;
      }
      scrollBar.hidden = false;
      var ratio = sched.clientWidth / sched.scrollWidth;
      var thumbPct = Math.max(ratio * 100, 18);
      var progress = Math.min(Math.max(sched.scrollLeft / maxScroll, 0), 1);
      scrollThumb.style.width = thumbPct + "%";
      scrollThumb.style.insetInlineStart = progress * (100 - thumbPct) + "%";
    }

    if (sched) {
      sched.addEventListener("scroll", updateScrollIndicator, { passive: true });
      window.addEventListener("resize", updateScrollIndicator, { passive: true });
      updateScrollIndicator();
    }

    /* Filtro por práctica */
    var chips = $$(".chip", ui);
    var slots = $$(".slot", sched);

    function applyFilter(practice) {
      var active = practice && practice !== "todas";
      chips.forEach(function (chip) {
        chip.setAttribute("aria-pressed", chip.dataset.filter === (active ? practice : "todas") ? "true" : "false");
      });
      slots.forEach(function (slot) {
        slot.classList.toggle("is-dim", active && slot.dataset.practica !== practice);
      });
      days.forEach(function (day) {
        var match = $$(".slot", day).some(function (slot) {
          return slot.dataset.practica === practice;
        });
        day.classList.toggle("has-match", active && match);
      });
      $$(".band", sched).forEach(function (band) {
        var match = $$(".slot", band).some(function (slot) {
          return slot.dataset.practica === practice;
        });
        band.classList.toggle("has-match", active && match);
      });
      sched.classList.toggle("is-filtered", !!active);
      ui.classList.toggle("is-filtered", !!active);

      if (sched && !desktop.matches) {
        if (active) {
          var firstMatchDay = $(".day.has-match .day__name", sched);
          if (firstMatchDay) {
            var targetLeft = Math.max(firstMatchDay.offsetLeft, 0);
            sched.scrollTo({ left: targetLeft, behavior: reduceMotion ? "auto" : "smooth" });
          }
        } else {
          sched.scrollTo({ left: 0, behavior: reduceMotion ? "auto" : "smooth" });
        }
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        applyFilter(chip.dataset.filter);
        track("horarios_filtro", { practica: chip.dataset.filter });
      });
    });

    function valid(practice) {
      return chips.some(function (chip) {
        return chip.dataset.filter === practice;
      });
    }

    /* Enlaces "Ver horarios de …" dentro de la página */
    $$("[data-goto-filter]").forEach(function (link) {
      link.addEventListener("click", function () {
        var practice = link.dataset.gotoFilter;
        if (practice === "meditacion") {
          if (tabs[1]) selectTab(tabs[1], false);
          return;
        }
        if (tabs[0]) selectTab(tabs[0], false);
        if (valid(practice)) applyFilter(practice);
      });
    });

    /* Llegada con /clases/?practica=yin-yoga#horarios */
    var param = new URLSearchParams(window.location.search).get("practica");
    if (param === "meditacion" && tabs[1]) {
      selectTab(tabs[1], false);
    } else if (param && valid(param)) {
      applyFilter(param);
    }
  }

  function initSchedule() {
    var ui = $(".sched-ui");
    var srcRoot = $("[data-clases-src]");
    var src = srcRoot ? srcRoot.getAttribute("data-clases-src") : "";

    if (!src || !("fetch" in window)) {
      setupScheduleUI(ui);
      return;
    }

    window
      .fetch(src)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        renderHorarios(data, ui);
        setupScheduleUI(ui, data);
      })
      .catch(function () {
        /* Si falla la carga (ej. protocolo file://), usa el HTML de respaldo */
        setupScheduleUI(ui);
      });
  }

  /* 7. Video del hero ---------------------------------------------------- */

  function initHeroVideo() {
    var saveData = navigator.connection && navigator.connection.saveData;

    function revealVideo(v) {
      v.classList.add("is-ready");
    }

    var pageHeadVideo = $(".page-head__media video");
    if (pageHeadVideo) {
      if (reduceMotion || saveData) {
        pageHeadVideo.removeAttribute("autoplay");
        pageHeadVideo.pause();
      } else {
        if (!pageHeadVideo.paused && pageHeadVideo.readyState >= 2) {
          revealVideo(pageHeadVideo);
        } else {
          pageHeadVideo.addEventListener(
            "playing",
            function () {
              revealVideo(pageHeadVideo);
            },
            { once: true }
          );
          var headAttempt = pageHeadVideo.play();
          if (headAttempt && headAttempt.catch) headAttempt.catch(function () {});
        }

        var pageHead = pageHeadVideo.closest(".page-head");
        if (pageHead) {
          pageHead.addEventListener("click", function (event) {
            if (event.target.closest("a, button")) return;
            if (pageHeadVideo.paused) {
              pageHeadVideo.play();
            } else {
              pageHeadVideo.pause();
            }
          });
        }
      }
    }

    var media = $("[data-hero-video]");
    var controls = $("[data-hero-controls]");
    var settings = config.heroVideo || {};
    var heroVideoEl = null;

    if (media && (settings.mp4 || settings.webm) && !reduceMotion && !saveData) {
      var poster = $("img", media);
      var prefix = media.getAttribute("data-hero-video") || "";
      var video = document.createElement("video");
      heroVideoEl = video;
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("muted", "");
      video.setAttribute("preload", "auto");
      video.setAttribute("aria-hidden", "true");
      if (poster) video.poster = poster.currentSrc || poster.src;

      [["webm", "video/webm"], ["mp4", "video/mp4"]].forEach(function (pair) {
        if (!settings[pair[0]]) return;
        var source = document.createElement("source");
        source.src = prefix + settings[pair[0]];
        source.type = pair[1];
        video.appendChild(source);
      });

      function button(label, onClick) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "hero__ctrl";
        b.textContent = label;
        b.addEventListener("click", onClick);
        return b;
      }

      var heroSection = media.closest(".hero") || media;
      var ready = false;
      video.addEventListener("playing", function () {
        revealVideo(video);
        if (ready) return;
        ready = true;

        /* Pausar/reproducir haciendo click en el fondo del hero */
        heroSection.addEventListener("click", function (event) {
          if (event.target.closest("a, button")) return;
          if (video.paused) {
            video.play();
          } else {
            video.pause();
          }
        });

        if (!controls) return;

        if (settings.sound) {
          var sound = button("Escuchar respiración", function () {
            video.muted = !video.muted;
            sound.textContent = video.muted ? "Escuchar respiración" : "Silenciar";
            sound.setAttribute("aria-pressed", video.muted ? "false" : "true");
            if (!video.muted) {
              if (video.paused) video.play();
              track("sonido_hero", {});
            }
          });
          sound.setAttribute("aria-pressed", "false");
          controls.appendChild(sound);
        }
      });

      video.addEventListener(
        "error",
        function () {
          video.classList.remove("is-ready");
        },
        true
      );

      media.appendChild(video);
      var attempt = video.play();
      if (attempt && attempt.catch) attempt.catch(function () {});
    }

    if (!reduceMotion && !saveData) {
      window.addEventListener("pageshow", function (event) {
        if (!event.persisted) return;
        [pageHeadVideo, heroVideoEl].forEach(function (v) {
          if (v && v.paused) {
            var resume = v.play();
            if (resume && resume.catch) resume.catch(function () {});
          }
        });
      });
    }
  }

  /* Inicio --------------------------------------------------------------- */

  function initFaq() {
    var items = $$(".faq details");
    if (!items.length || reduceMotion || !("animate" in HTMLElement.prototype)) return;

    items.forEach(function (details) {
      var summary = $("summary", details);
      var answer = $(".faq__answer", details);
      if (!summary || !answer) return;

      var heightAnim = null;
      var fadeAnim = null;

      function cleanup() {
        details.style.height = "";
        details.style.overflow = "";
        details.classList.remove("is-closing");
        heightAnim = null;
        fadeAnim = null;
      }

      summary.addEventListener("click", function (event) {
        event.preventDefault();

        if (heightAnim) heightAnim.cancel();
        if (fadeAnim) fadeAnim.cancel();

        var startHeight = details.offsetHeight;
        details.style.overflow = "clip";

        if (details.open) {
          details.classList.add("is-closing");
          var endHeight = summary.offsetHeight;

          heightAnim = details.animate(
            [{ height: startHeight + "px" }, { height: endHeight + "px" }],
            { duration: 320, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
          );
          fadeAnim = answer.animate(
            [
              { opacity: 1, transform: "translateY(0)" },
              { opacity: 0, transform: "translateY(-0.25rem)" }
            ],
            { duration: 240, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
          );

          heightAnim.onfinish = function () {
            details.open = false;
            cleanup();
          };
          heightAnim.oncancel = cleanup;
        } else {
          details.classList.remove("is-closing");
          details.open = true;
          var openHeight = details.offsetHeight;

          heightAnim = details.animate(
            [{ height: startHeight + "px" }, { height: openHeight + "px" }],
            { duration: 340, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
          );
          fadeAnim = answer.animate(
            [
              { opacity: 0, transform: "translateY(-0.25rem)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 320, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
          );

          heightAnim.onfinish = cleanup;
          heightAnim.oncancel = cleanup;
        }
      });
    });
  }

  function initGuideModals() {
    var RETURN_KEY = "astau_return_practicas";

    document.addEventListener("click", function (event) {
      var guideLink = event.target.closest('.practice .meta a[href*="astau/#"]');
      if (!guideLink) return;
      try {
        window.sessionStorage.setItem(RETURN_KEY, "1");
      } catch (e) {}
    });

    var modals = $$("dialog.guide-modal");
    if (!modals.length) return;

    var returnToPracticasOnClose = false;

    var supportsDisplayTransition;
    function canTransitionDisplay() {
      if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
      if (!window.CSS || !window.CSS.supports || !window.CSS.supports("transition-behavior", "allow-discrete") || !document.body) {
        return false;
      }
      var probe = document.createElement("div");
      probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
      document.body.appendChild(probe);
      window.getComputedStyle(probe).display;
      probe.style.display = "none";
      supportsDisplayTransition = window.getComputedStyle(probe).display === "block";
      probe.remove();
      return supportsDisplayTransition;
    }

    function supportsTopLayerExit() {
      return !!(window.CSS && window.CSS.supports && window.CSS.supports("overlay", "auto") && canTransitionDisplay());
    }

    function closeTopLayer(dialog) {
      if (!dialog || !dialog.open) return;
      if (!supportsTopLayerExit() && !reduceMotion && dialog.getAnimations) {
        dialog.setAttribute("data-closing", "");
        var animations = dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
          Promise.race([
            Promise.allSettled(
              animations.map(function (a) {
                return a.finished;
              })
            ),
            new Promise(function (resolve) {
              window.setTimeout(resolve, 400);
            })
          ]).then(function () {
            if (!dialog.hasAttribute("data-closing")) return;
            dialog.removeAttribute("data-closing");
            dialog.close();
          });
          return;
        }
        dialog.removeAttribute("data-closing");
      }
      dialog.close();
    }

    function isOutside(event, dialog) {
      var r = dialog.getBoundingClientRect();
      return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
    }

    $$("[data-guide-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        returnToPracticasOnClose = false;
        var modal = document.getElementById(btn.getAttribute("data-guide-open"));
        if (modal && !modal.open && typeof modal.showModal === "function") {
          modal.removeAttribute("data-closing");
          modal.showModal();
        }
      });
    });

    modals.forEach(function (dialog) {
      $$(".guide__tags a", dialog).forEach(function (tagLink) {
        tagLink.addEventListener("click", function () {
          returnToPracticasOnClose = false;
        });
      });

      $$("[data-modal-close]", dialog).forEach(function (closeBtn) {
        closeBtn.addEventListener("click", function () {
          closeTopLayer(dialog);
        });
      });

      dialog.addEventListener("cancel", function (event) {
        event.preventDefault();
        closeTopLayer(dialog);
      });

      dialog.addEventListener("close", function () {
        if (returnToPracticasOnClose) {
          returnToPracticasOnClose = false;
          var body = document.body;
          var root =
            body && body.dataset.root
              ? body.dataset.root === "."
                ? ""
                : body.dataset.root.replace(/\/$/, "") + "/"
              : "../";
          window.location.replace(root + "clases/#practicas");
          return;
        }
        var currentHash = (window.location.hash || "").replace(/^#/, "");
        if (currentHash && "modal-" + currentHash === dialog.id && window.history && window.history.replaceState) {
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      });

      if (!("closedBy" in HTMLDialogElement.prototype)) {
        var pressedOutside = false;
        dialog.addEventListener("pointerdown", function (event) {
          pressedOutside = event.target === dialog && isOutside(event, dialog);
        });
        dialog.addEventListener("pointerup", function (event) {
          if (pressedOutside && event.target === dialog && isOutside(event, dialog)) {
            closeTopLayer(dialog);
          }
          pressedOutside = false;
        });
      }
    });

    function cameFromClasesPage() {
      var fromSession = false;
      try {
        fromSession = window.sessionStorage.getItem(RETURN_KEY) === "1";
        if (fromSession) window.sessionStorage.removeItem(RETURN_KEY);
      } catch (e) {}
      if (fromSession) return true;

      try {
        var navEntries = window.performance && window.performance.getEntriesByType ? window.performance.getEntriesByType("navigation") : [];
        var isReload = navEntries && navEntries[0] && navEntries[0].type === "reload";
        if (!isReload && document.referrer) {
          var refUrl = new URL(document.referrer, window.location.href);
          if (refUrl.origin === window.location.origin && /\/clases(\/index\.html|\/)?$/.test(refUrl.pathname)) {
            return true;
          }
        }
      } catch (e) {}
      return false;
    }

    function openFromHash() {
      var hash = (window.location.hash || "").replace(/^#/, "");
      if (!hash) return;
      var modal = document.getElementById("modal-" + hash);
      if (modal && typeof modal.showModal === "function") {
        if (cameFromClasesPage()) {
          returnToPracticasOnClose = true;
        }
        modals.forEach(function (other) {
          if (other !== modal && other.open) other.close();
        });
        if (!modal.open) {
          modal.removeAttribute("data-closing");
          modal.showModal();
        }
      }
    }

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
  }

  /* 9. Línea Viva Sūtra + Pintado de palabras (Astau) -------------------- */

  function initSutraLine() {
    var section = $("[data-sutra-section]");
    if (!section) return;

    var cfg = window.ASTAU_LINEA_CONFIG || {};
    var estilo = cfg.estilo || {};
    var scrollCfg = cfg.scroll || {};
    var textosCfg = cfg.textos || {};
    var transCfg = cfg.transiciones || {};

    var canvasWrap = $("[data-sutra-canvas]", section) || section;
    var svg = $("[data-sutra-svg]", section);
    var pathGuide = $("[data-sutra-guide]", section);
    var pathTrail = $("[data-sutra-trail]", section);
    var pathMain = $("[data-sutra-main]", section);
    var orbGroup = $("[data-sutra-orb]", section);
    var orbHalo = $("[data-sutra-orb-halo]", section);
    var orbDot = $("[data-sutra-orb-dot]", section);
    var orbCore = $("[data-sutra-orb-core]", section);

    var waveTopPath = $("[data-sutra-wave-top]", section);
    var waveBottomPath = $("[data-sutra-wave-bottom]", section);
    var portalStart = $("[data-sutra-portal-start]", section);
    var portalEnd = $("[data-sutra-portal-end]", section);
    var portalMark = portalStart ? $(".sutra-portal__mark", portalStart) : null;
    var portalRing = portalStart ? $(".sutra-portal__ring", portalStart) : null;

    if (waveTopPath && transCfg.mostrarCurvaSuperior === false) {
      waveTopPath.closest(".sutra-wave").style.display = "none";
    }
    if (waveBottomPath && transCfg.mostrarCurvaInferior === false) {
      waveBottomPath.closest(".sutra-wave").style.display = "none";
    }
    if (portalStart && transCfg.mostrarPortalInicio === false) {
      portalStart.style.display = "none";
    }
    if (portalEnd && transCfg.mostrarPortalFin === false) {
      portalEnd.style.display = "none";
    }

    if (!svg || !pathMain) return;

    /* 1. Aplicar estilos desde la configuración */
    var colorLinea = estilo.colorLinea || "#5b2e44";
    var grosorLinea = estilo.grosorLinea != null ? estilo.grosorLinea : 2.4;
    var opacidadLinea = estilo.opacidadLinea != null ? estilo.opacidadLinea : 0.9;

    pathMain.setAttribute("stroke", colorLinea);
    pathMain.setAttribute("stroke-width", String(grosorLinea));
    pathMain.setAttribute("stroke-linecap", "round");
    pathMain.setAttribute("stroke-opacity", String(opacidadLinea));

    if (pathTrail) {
      if (estilo.mostrarEstela === false) {
        pathTrail.style.display = "none";
      } else {
        pathTrail.setAttribute("stroke", estilo.colorEstela || colorLinea);
        pathTrail.setAttribute("stroke-width", String(estilo.grosorEstela != null ? estilo.grosorEstela : 28));
        pathTrail.setAttribute("stroke-linecap", "round");
        pathTrail.setAttribute("stroke-opacity", String(estilo.opacidadEstela != null ? estilo.opacidadEstela : 0.065));
      }
    }

    if (pathGuide) {
      if (estilo.mostrarSurcoGuia === false) {
        pathGuide.style.display = "none";
      } else {
        pathGuide.setAttribute("stroke", estilo.colorGuia || "#c0b8b1");
        pathGuide.setAttribute("stroke-width", String(estilo.grosorGuia != null ? estilo.grosorGuia : 1));
        if (estilo.trazoGuia !== "") {
          pathGuide.setAttribute("stroke-dasharray", estilo.trazoGuia || "3 7");
        }
        pathGuide.setAttribute("stroke-opacity", String(estilo.opacidadGuia != null ? estilo.opacidadGuia : 0.65));
      }
    }

    if (orbGroup) {
      if (estilo.mostrarOrbe === false) {
        orbGroup.style.display = "none";
      } else {
        var rOrbe = estilo.radioOrbe != null ? estilo.radioOrbe : 4.5;
        var rHalo = estilo.radioHaloOrbe != null ? estilo.radioHaloOrbe : 14;
        if (orbHalo) {
          orbHalo.setAttribute("r", String(rHalo));
          orbHalo.setAttribute("fill", colorLinea);
          orbHalo.setAttribute("fill-opacity", String(estilo.opacidadHaloOrbe != null ? estilo.opacidadHaloOrbe : 0.2));
        }
        if (orbDot) {
          orbDot.setAttribute("r", String(rOrbe));
          orbDot.setAttribute("fill", colorLinea);
        }
        if (orbCore) {
          orbCore.setAttribute("r", String(Math.max(1.5, rOrbe * 0.42)));
          orbCore.setAttribute("fill", estilo.colorCentroOrbe || colorLinea);
        }
      }
    }

    /* 2. Separar palabras de cada bloque preservando <em class="sutra-accent"> */
    var wordBlocks = [];
    var textEls = $$("[data-sutra-text]", section);
    var totalBlocks = textEls.length || 1;
    var isManifiesto =
      section.getAttribute("aria-labelledby") === "manifiesto-titulo" || totalBlocks >= 4;

    var defaultRanges =
      (isManifiesto && textosCfg.rangosManifiesto) ||
      textosCfg.rangos || [
        [0.02, 0.34],
        [0.32, 0.66],
        [0.64, 0.94]
      ];

    textEls.forEach(function (el, blockIdx) {
      var stepCard = el.closest(".sutra-step");
      if (stepCard) {
        if (textosCfg.opacidadFondoTexto != null && textosCfg.opacidadFondoTexto > 0) {
          stepCard.style.backgroundColor = "rgb(238 234 228 / " + textosCfg.opacidadFondoTexto + ")";
        } else {
          stepCard.style.backgroundColor = "transparent";
        }
        if (textosCfg.blurFondoTexto != null && textosCfg.blurFondoTexto > 0) {
          var blurVal = "blur(" + textosCfg.blurFondoTexto + "px)";
          stepCard.style.backdropFilter = blurVal;
          stepCard.style.webkitBackdropFilter = blurVal;
        } else {
          stepCard.style.backdropFilter = "none";
          stepCard.style.webkitBackdropFilter = "none";
        }
      }
      var words = [];
      var nodes = Array.prototype.slice.call(el.childNodes);
      el.innerHTML = "";

      function pushWordsFromText(text, isAccent) {
        var parts = text.replace(/\s+/g, " ").trim().split(" ");
        parts.forEach(function (w) {
          if (!w) return;
          var span = document.createElement("span");
          span.className = "sutra-word" + (isAccent ? " sutra-word--accent" : "");
          span.textContent = w;
          el.appendChild(span);
          el.appendChild(document.createTextNode(" "));
          words.push({ el: span, accent: isAccent, lastState: -1 });
        });
      }

      nodes.forEach(function (node) {
        if (node.nodeType === 3) {
          pushWordsFromText(node.textContent, false);
        } else if (node.nodeType === 1) {
          if (node.tagName === "BR") {
            el.appendChild(document.createElement("br"));
            return;
          }
          var isAccent =
            node.classList.contains("sutra-accent") ||
            node.tagName === "EM" ||
            node.tagName === "STRONG";
          pushWordsFromText(node.textContent, isAccent);
        }
      });

      var blockRange;
      if (totalBlocks === defaultRanges.length && defaultRanges[blockIdx]) {
        blockRange = defaultRanges[blockIdx];
      } else {
        var span = 0.92 / totalBlocks;
        var r0 = Math.max(0.02, 0.02 + blockIdx * span - (blockIdx > 0 ? 0.02 : 0));
        var r1 = Math.min(0.94, 0.02 + (blockIdx + 1) * span);
        blockRange = [r0, r1];
      }

      wordBlocks.push({
        el: el,
        stepCard: stepCard,
        words: words,
        range: blockRange,
        autoRange: null
      });
    });

    function parseHexRgb(hex, fallback) {
      var clean = String(hex || "").replace("#", "").trim();
      if (clean.length === 3) {
        clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
      }
      if (clean.length !== 6) return fallback;
      var num = parseInt(clean, 16);
      if (isNaN(num)) return fallback;
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }

    function mixRgbString(rgbA, rgbB, t) {
      var r = Math.round(rgbA[0] + (rgbB[0] - rgbA[0]) * t);
      var g = Math.round(rgbA[1] + (rgbB[1] - rgbA[1]) * t);
      var b = Math.round(rgbA[2] + (rgbB[2] - rgbA[2]) * t);
      return "rgb(" + r + " " + g + " " + b + ")";
    }

    /* 3. Generador de curva orgánica (Spline Hermite Monótono en Y / Onda Sinusoidal) */
    var isMobileQuery = window.matchMedia("(max-width: 47.99rem)");
    var isTabletQuery = window.matchMedia("(min-width: 48rem) and (max-width: 63.99rem)");
    var startMedallion = portalStart ? $(".sutra-portal__medallion", portalStart) : null;
    var endVisualTarget = portalEnd
      ? $(".sutra-portal__cta .link, .sutra-portal__bloom", portalEnd) || portalEnd
      : null;

    function resolvePoints() {
      var rawPts;
      if (isMobileQuery.matches) {
        rawPts =
          (isManifiesto && cfg.puntosManifiestoMobile) ||
          (!isManifiesto && cfg.puntosConceptosMobile) ||
          cfg.puntosMobile;
      } else if (isTabletQuery.matches) {
        rawPts =
          (isManifiesto && cfg.puntosManifiestoTablet) ||
          (!isManifiesto && cfg.puntosConceptosTablet) ||
          cfg.puntosTablet;
      }
      if (!rawPts) {
        rawPts =
          (isManifiesto && cfg.puntosManifiesto) ||
          (!isManifiesto && cfg.puntosConceptos) ||
          cfg.puntos || [
            { x: 50, y: 0 },
            { x: 68, y: 21 },
            { x: 32, y: 52 },
            { x: 76, y: 81 },
            { x: 50, y: 100 }
          ];
      }
      return rawPts;
    }

    var activePoints = resolvePoints();

    function buildSmoothPath(pts, width, height, tension) {
      if (!pts || !pts.length) return "";
      var p = pts.map(function (pt) {
        return { x: (pt.x / 100) * width, y: (pt.y / 100) * height };
      });
      if (p.length === 1) return "M " + p[0].x + " " + p[0].y;
      var t = tension != null ? tension : 0.45;
      if (t <= 0) {
        return p
          .map(function (pt, idx) {
            return (idx === 0 ? "M " : "L ") + pt.x.toFixed(1) + " " + pt.y.toFixed(1);
          })
          .join(" ");
      }

      var n = p.length;
      var m = new Array(n);
      /* Entrada y salida estrictamente verticales en los portales superior e inferior */
      m[0] = 0;
      m[n - 1] = 0;

      for (var j = 1; j < n - 1; j++) {
        var dy0 = Math.max(1, p[j].y - p[j - 1].y);
        var dy1 = Math.max(1, p[j + 1].y - p[j].y);
        var s0 = (p[j].x - p[j - 1].x) / dy0;
        var s1 = (p[j + 1].x - p[j].x) / dy1;

        /* En crestas de onda (cambio de dirección izq/der), tangente vertical pura (0)
           para lograr una onda de respiración sin codos ni sobreimpulsos */
        if (s0 * s1 <= 0) {
          m[j] = 0;
        } else {
          /* Media armónica ponderada (Fritsch-Carlson) en puntos intermedios */
          var w1 = 2 * dy1 + dy0;
          var w2 = dy1 + 2 * dy0;
          m[j] = (w1 + w2) / (w1 / s0 + w2 / s1);
        }
      }

      var handleFactor = Math.min(0.49, Math.max(0.32, t));
      var d = "M " + p[0].x.toFixed(1) + " " + p[0].y.toFixed(1);
      for (var i = 0; i < n - 1; i++) {
        var p1 = p[i];
        var p2 = p[i + 1];
        var dy = Math.max(0, p2.y - p1.y);

        var cp1x = p1.x + m[i] * dy * handleFactor;
        var cp1y = p1.y + dy * handleFactor;
        var cp2x = p2.x - m[i + 1] * dy * handleFactor;
        var cp2y = p2.y - dy * handleFactor;

        d +=
          " C " +
          cp1x.toFixed(1) +
          " " +
          cp1y.toFixed(1) +
          ", " +
          cp2x.toFixed(1) +
          " " +
          cp2y.toFixed(1) +
          ", " +
          p2.x.toFixed(1) +
          " " +
          p2.y.toFixed(1);
      }
      return d;
    }

    var totalLen = 1000;
    var canvasHeight = 1000;
    var yToLengthTable = [];

    function syncCanvasEndpointsToPortals() {
      if (canvasWrap === section) return;
      var sRect = section.getBoundingClientRect();
      if (sRect.height < 120) return;

      if (startMedallion && portalStart && portalStart.style.display !== "none") {
        var mRect = startMedallion.getBoundingClientRect();
        var topOffset = Math.max(0, mRect.bottom - sRect.top - 0.5);
        canvasWrap.style.top = topOffset.toFixed(1) + "px";
      }
      if (endVisualTarget && portalEnd && portalEnd.style.display !== "none") {
        var eRect = endVisualTarget.getBoundingClientRect();
        var bottomOffset = Math.max(0, sRect.bottom - eRect.top - 0.5);
        canvasWrap.style.bottom = bottomOffset.toFixed(1) + "px";
      }
    }

    function rebuildGeometry() {
      syncCanvasEndpointsToPortals();

      var w = Math.max(280, canvasWrap.clientWidth);
      var h = Math.max(320, canvasWrap.clientHeight);
      canvasHeight = h;
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);

      var d =
        cfg.svgPathManual && cfg.svgPathManual.trim()
          ? cfg.svgPathManual.trim()
          : buildSmoothPath(activePoints, w, h, cfg.tensionCurva);

      if (pathGuide) pathGuide.setAttribute("d", d);
      if (pathTrail) pathTrail.setAttribute("d", d);
      pathMain.setAttribute("d", d);

      if (typeof pathMain.getTotalLength === "function") {
        totalLen = Math.max(1, pathMain.getTotalLength());
        pathMain.style.strokeDasharray = String(totalLen);
        if (pathTrail) pathTrail.style.strokeDasharray = String(totalLen);

        /* Tabla de muestreo monotónica para que el orbe avance en Y como seda */
        yToLengthTable = [];
        var samples = 200;
        var maxSeenY = 0;
        for (var s = 0; s <= samples; s++) {
          var lenRatio = s / samples;
          var len = lenRatio * totalLen;
          var pt = pathMain.getPointAtLength(len);
          var rawY = Math.min(1, Math.max(0, pt.y / Math.max(1, h)));
          if (s === 0) rawY = 0;
          if (s === samples) rawY = 1;
          if (rawY < maxSeenY) rawY = maxSeenY;
          maxSeenY = rawY;
          yToLengthTable.push({ yRatio: rawY, lenRatio: lenRatio });
        }
      }

      /* Medir la posición vertical real de cada bloque de texto dentro del lienzo
         para que se ilumine apenas entra en la zona de lectura */
      if (textosCfg.usarPosicionReal !== false) {
        var cRect = canvasWrap.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight || 800;
        var leadStartRatio = (vh * (textosCfg.adelantoInicioVh != null ? textosCfg.adelantoInicioVh : 0.24)) / Math.max(1, h);
        var leadEndRatio = (vh * (textosCfg.adelantoFinVh != null ? textosCfg.adelantoFinVh : 0.05)) / Math.max(1, h);

        wordBlocks.forEach(function (block) {
          if (!block.el) return;
          var bRect = block.el.getBoundingClientRect();
          var topRatio = (bRect.top - cRect.top) / Math.max(1, h);
          var bottomRatio = (bRect.bottom - cRect.top) / Math.max(1, h);
          var startP = Math.max(0, topRatio - leadStartRatio);
          var endP = Math.max(startP + 0.075, bottomRatio - leadEndRatio);
          block.autoRange = [startP, Math.min(0.95, endP)];
        });
      }
    }

    function mapScrollProgressToArcRatio(p) {
      if (scrollCfg.compensarCurvasHorizontales === false || !yToLengthTable.length) {
        return p;
      }
      if (p <= 0) return 0;
      if (p >= 1) return 1;
      for (var i = 0; i < yToLengthTable.length - 1; i++) {
        var a = yToLengthTable[i];
        var b = yToLengthTable[i + 1];
        if (p >= a.yRatio && p <= b.yRatio) {
          var span = b.yRatio - a.yRatio;
          if (span <= 0.00001) return b.lenRatio;
          var t = (p - a.yRatio) / span;
          return a.lenRatio + t * (b.lenRatio - a.lenRatio);
        }
      }
      return 1;
    }

    /* 4. Cálculo y renderizado del progreso de scroll con inercia de seda */
    var targetP = 0;
    var currentP = 0;
    var rafId = null;
    var isStepAnimating = false;
    var baseLerpFactor = reduceMotion ? 1 : scrollCfg.suavizado != null ? scrollCfg.suavizado : 0.18;
    var stepLerpFactor = reduceMotion ? 1 : scrollCfg.suavizadoEnPaso != null ? scrollCfg.suavizadoEnPaso : 0.36;
    var speedMult = scrollCfg.velocidad != null ? scrollCfg.velocidad : 1.0;
    var screenAnchorStart = scrollCfg.alturaEnPantalla != null ? scrollCfg.alturaEnPantalla : 0.60;
    var screenAnchorEnd = scrollCfg.alturaEnPantallaFinal != null ? scrollCfg.alturaEnPantallaFinal : screenAnchorStart;

    var offOpacity = textosCfg.opacidadApagada != null ? textosCfg.opacidadApagada : 0.32;
    var offBlur = textosCfg.blurApagada != null ? textosCfg.blurApagada : 0;
    var offColor = textosCfg.colorApagada || "#8a837b";
    var onColor = textosCfg.colorEncendida || "#5b2e44";
    var worldColor = textosCfg.colorMundoManifiesto || "#5b2e44";
    var accentColor = textosCfg.colorAcento || "#5b2e44";

    var offRgb = parseHexRgb(offColor, [138, 131, 123]);
    var onRgb = parseHexRgb(onColor, [91, 46, 68]);
    var worldRgb = parseHexRgb(worldColor, [91, 46, 68]);
    var accentRgb = parseHexRgb(accentColor, [91, 46, 68]);

    function computeTargetProgress() {
      if (reduceMotion) return 1;
      var rect = canvasWrap.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var totalTravel = Math.max(1, rect.height);

      /* Horizonte progresivo: comienza en screenAnchorStart y avanza suavemente a screenAnchorEnd
         para que al posarse en la última estrofa el filamento complete su llegada al cierre */
      var approxP = Math.min(1, Math.max(0, (vh * screenAnchorStart - rect.top) / totalTravel));
      var dynamicAnchor = screenAnchorStart + (screenAnchorEnd - screenAnchorStart) * approxP;
      var rawP = (vh * dynamicAnchor - rect.top) / totalTravel;
      var scaledP = (rawP - 0.5) * speedMult + 0.5;
      return Math.min(1, Math.max(0, scaledP));
    }

    function renderProgress(p) {
      var arcRatio = mapScrollProgressToArcRatio(p);
      var dashOffset = totalLen * (1 - arcRatio);
      var lineVisible = arcRatio > 0.001;
      pathMain.style.strokeDashoffset = dashOffset.toFixed(1);
      pathMain.style.opacity = lineVisible ? "1" : "0";
      if (pathTrail) {
        pathTrail.style.strokeDashoffset = dashOffset.toFixed(1);
        pathTrail.style.opacity = lineVisible ? "1" : "0";
      }

      if (orbGroup && estilo.mostrarOrbe !== false && typeof pathMain.getPointAtLength === "function") {
        var pt = pathMain.getPointAtLength(totalLen * Math.min(1, Math.max(0, arcRatio)));
        /* Aparición suave al nacer del medallón y fusión delicada al posarse en el cierre */
        var fadeIn = Math.min(1, p / 0.035);
        var fadeOut = p > 0.965 ? Math.max(0, (1 - p) / 0.035) : 1;
        var orbAlpha = Math.min(fadeIn, fadeOut);
        orbGroup.setAttribute("transform", "translate(" + pt.x.toFixed(1) + ", " + pt.y.toFixed(1) + ")");
        orbGroup.style.opacity = orbAlpha.toFixed(3);
      }

      /* Animar portales y arcos orgánicos de entrada y salida */
      var curveIntensity = transCfg.intensidadCurvaScroll != null ? transCfg.intensidadCurvaScroll : 1;
      if (waveTopPath && curveIntensity > 0) {
        var topDepth = Math.round(28 + (1 - Math.min(1, p * 1.6)) * 88 * curveIntensity);
        waveTopPath.setAttribute("d", "M0,0 L1440,0 L1440,18 Q720," + topDepth + " 0,18 Z");
      }
      if (waveBottomPath && curveIntensity > 0) {
        var bottomCurve = Math.round(92 - Math.max(0, (p - 0.5) * 2) * 82 * curveIntensity);
        waveBottomPath.setAttribute("d", "M0,120 L1440,120 L1440,102 Q720," + bottomCurve + " 0,102 Z");
      }

      var rotDeg = transCfg.rotacionIsotipoGrados != null ? transCfg.rotacionIsotipoGrados : 30;
      if (portalMark) {
        portalMark.style.transform = "rotate(" + (p * rotDeg).toFixed(1) + "deg)";
      }
      if (portalRing) {
        portalRing.style.transform = "rotate(" + (-p * rotDeg * 1.4).toFixed(1) + "deg) scale(" + (1 + Math.sin(p * Math.PI) * 0.08).toFixed(3) + ")";
      }
      if (portalEnd) {
        var bloomThreshold = transCfg.umbralFloracionFinal != null ? transCfg.umbralFloracionFinal : 0.92;
        portalEnd.classList.toggle("is-blooming", p >= bloomThreshold);
      }

      wordBlocks.forEach(function (block) {
        var activeRange = block.autoRange || block.range;
        var rStart = activeRange[0];
        var rEnd = activeRange[1];
        var localP = (p - rStart) / Math.max(0.01, rEnd - rStart);
        var count = block.words.length || 1;
        var feather = Math.max(0.24, 2.6 / count);

        if (block.stepCard) {
          block.stepCard.classList.toggle("is-active", localP >= 0.08);
        }

        block.words.forEach(function (item, idx) {
          var threshold = (idx / Math.max(1, count - 1)) * (1 - feather);
          var rawW = reduceMotion ? 1 : (localP - threshold) / feather;
          var wP = Math.min(1, Math.max(0, rawW));
          if (Math.abs(wP - item.lastState) < 0.003 && item.lastState !== -1) return;
          item.lastState = wP;

          /* Curva easeOut para que las palabras cobren contraste y cuerpo con fluidez */
          var easeW = 1 - (1 - wP) * (1 - wP);
          var op = offOpacity + (1 - offOpacity) * easeW;
          var targetRgb = item.accent ? accentRgb : isManifiesto ? worldRgb : onRgb;

          item.el.style.opacity = op.toFixed(3);
          item.el.style.color = mixRgbString(offRgb, targetRgb, easeW);
          if (offBlur > 0) {
            var blurPx = offBlur * (1 - easeW);
            item.el.style.filter = blurPx <= 0.04 ? "none" : "blur(" + blurPx.toFixed(2) + "px)";
          } else if (item.el.style.filter) {
            item.el.style.filter = "";
          }
        });
      });
    }

    function tick() {
      var diff = targetP - currentP;
      var activeLerp = isStepAnimating ? stepLerpFactor : baseLerpFactor;
      if (Math.abs(diff) > 0.00025) {
        currentP += diff * activeLerp;
        renderProgress(currentP);
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentP = targetP;
        renderProgress(currentP);
        rafId = null;
      }
    }

    function onScrollOrResize() {
      targetP = computeTargetProgress();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function refreshAll() {
      activePoints = resolvePoints();
      rebuildGeometry();
      onScrollOrResize();
    }

    rebuildGeometry();
    targetP = computeTargetProgress();
    currentP = targetP;
    renderProgress(currentP);

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", refreshAll, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshAll);
    }
    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () {
        refreshAll();
      });
      ro.observe(section);
    }

    var editorActive = cfg.modoEditor === true || window.location.search.indexOf("editar-linea") !== -1;

    /* 4b. Scroll guiado de seda paso a paso entre cada estrofa (scrollPorPasos) */
    var stepScrollCfg = scrollCfg.scrollPorPasos || {};
    var stepCards = $$(".sutra-step", section);
    var siteHeader = $(".header");
    var isTouchDeviceQuery = window.matchMedia("(hover: none) and (pointer: coarse)");

    function isStepScrollBlockedOnDevice() {
      if (stepScrollCfg.activoEnMobile === true) return false;
      return isMobileQuery.matches || isTouchDeviceQuery.matches;
    }

    if (stepScrollCfg.activo !== false && !reduceMotion && stepCards.length > 1) {
      var stepDuration = stepScrollCfg.duracionMs != null ? stepScrollCfg.duracionMs : 520;
      var minGestureGapMs = stepScrollCfg.pausaEntrePasosMs != null ? stepScrollCfg.pausaEntrePasosMs : 180;
      var stepStopRatio = stepScrollCfg.posicionEnPantalla != null ? stepScrollCfg.posicionEnPantalla : 0.46;
      var captureVh = stepScrollCfg.zonaCapturaVh != null ? stepScrollCfg.zonaCapturaVh : 0.34;

      var stepAnimRaf = null;
      var stepAnimDir = 0;
      var activeDestinationY = null;
      var scrollFloatY = window.scrollY;
      var scrollVelocityY = 0;
      var lastFrameTs = 0;
      var touchActive = false;
      var touchSettleTimer = null;

      /* Detector ágil de campana de gesto (Subida → Pico → Bajada):
         absorbe toda la inercia decreciente de un gesto, pero destraba en el acto
         apenas detecta un nuevo empuje ascendente de dedos o clic de rueda */
      var lastWheelEventTs = 0;
      var lastStepTriggerTs = 0;
      var prevWheelAbsDelta = 0;
      var peakDeltaSinceTrigger = 0;
      var hasDecayedSinceTrigger = false;
      var minDeltaAfterDecay = Infinity;
      var risingDeltaFrames = 0;
      var wheelGestureConsumed = false;
      var wheelGestureDir = 0;

      function getHeaderClearance(vh) {
        if (!siteHeader) return 0;
        var h = siteHeader.offsetHeight || 83;
        return Math.min(vh * 0.16, Math.min(92, h));
      }

      function getStepTargetY(stepEl, idx) {
        var r = stepEl.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight || 800;
        var clearance = getHeaderClearance(vh);
        var opticalAnchor = clearance + (vh - clearance) * stepStopRatio;
        var centerInPage = window.scrollY + r.top + r.height * 0.5;
        var target = centerInPage - opticalAnchor;

        /* En la última estrofa, encuadrar también el botón / portal de cierre para que el final
           de la línea se vea posarse con delicadeza sin cortar el botón abajo */
        if (idx === stepCards.length - 1 && endVisualTarget) {
          var eRect = endVisualTarget.getBoundingClientRect();
          var endBottomInPage = window.scrollY + eRect.bottom;
          var minScrollForEnd = endBottomInPage - vh * 0.9;
          var stepTopInPage = window.scrollY + r.top;
          var maxScrollWithoutHeaderOverlap = stepTopInPage - (clearance + 24);
          if (minScrollForEnd > target) {
            target = Math.min(minScrollForEnd, Math.max(target, maxScrollWithoutHeaderOverlap));
          }
        }
        return Math.max(0, Math.round(target));
      }

      function getAllStepTargets() {
        return stepCards.map(getStepTargetY);
      }

      function cancelStepGlide() {
        if (stepAnimRaf) {
          window.cancelAnimationFrame(stepAnimRaf);
          stepAnimRaf = null;
        }
        isStepAnimating = false;
        activeDestinationY = null;
        scrollVelocityY = 0;
        lastFrameTs = 0;
      }

      function animateScrollToY(destinationY, duration, dir) {
        if (!isStepAnimating) {
          scrollFloatY = window.scrollY;
          scrollVelocityY = 0;
          lastFrameTs = 0;
        }

        if (Math.abs(destinationY - scrollFloatY) < 4 && Math.abs(scrollVelocityY) < 10) {
          cancelStepGlide();
          return;
        }

        activeDestinationY = destinationY;
        stepAnimDir = dir || (destinationY >= scrollFloatY ? 1 : -1);
        isStepAnimating = true;

        /* Amortiguación crítica continua (smoothDamp): arranque sedoso sin tirón, aterrizaje
           suave y conservación de velocidad si el usuario encadena otro scroll en el camino */
        var smoothTime = Math.max(0.11, (duration || stepDuration) / 2850);

        function springFrame(now) {
          if (!isStepAnimating || activeDestinationY == null) return;
          var dt = lastFrameTs ? Math.min(0.05, Math.max(0.004, (now - lastFrameTs) / 1000)) : 1 / 60;
          lastFrameTs = now;

          var omega = 2 / smoothTime;
          var x = omega * dt;
          var exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
          var change = scrollFloatY - activeDestinationY;
          var temp = (scrollVelocityY + omega * change) * dt;
          scrollVelocityY = (scrollVelocityY - omega * temp) * exp;
          scrollFloatY = activeDestinationY + (change + temp) * exp;

          if (Math.abs(activeDestinationY - scrollFloatY) < 0.75 && Math.abs(scrollVelocityY) < 12) {
            window.scrollTo({ top: activeDestinationY, behavior: "instant" });
            onScrollOrResize();
            cancelStepGlide();
            return;
          }

          window.scrollTo({ top: scrollFloatY, behavior: "instant" });
          onScrollOrResize();
          stepAnimRaf = window.requestAnimationFrame(springFrame);
        }

        if (!stepAnimRaf) {
          stepAnimRaf = window.requestAnimationFrame(springFrame);
        }
      }

      function findNextStepIndex(targets, refY, dir) {
        var tolerance = 20;
        if (dir > 0) {
          for (var i = 0; i < targets.length; i++) {
            if (targets[i] > refY + tolerance) {
              return i;
            }
          }
          return -1;
        } else {
          for (var j = targets.length - 1; j >= 0; j--) {
            if (targets[j] < refY - tolerance) {
              return j;
            }
          }
          return -1;
        }
      }

      window.addEventListener(
        "wheel",
        function (ev) {
          if (editorActive || reduceMotion || isStepScrollBlockedOnDevice()) return;
          if (ev.ctrlKey || ev.metaKey || ev.defaultPrevented) return;
          if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
          if (document.body.classList.contains("menu-open") || $("dialog[open]")) return;

          var absDelta = Math.abs(ev.deltaY);
          var dir = ev.deltaY > 0 ? 1 : ev.deltaY < 0 ? -1 : 0;
          if (!dir) return;

          var now = performance.now();
          var gapMs = now - lastWheelEventTs;
          var sinceTriggerMs = now - lastStepTriggerTs;

          if (absDelta > prevWheelAbsDelta + 0.5) {
            risingDeltaFrames++;
          } else if (absDelta < prevWheelAbsDelta - 0.5) {
            risingDeltaFrames = 0;
          }

          /* 1) Pausa real entre gestos (>140ms sin eventos) o cambio de sentido = gesto nuevo inmediato */
          if (gapMs > 140 || dir !== wheelGestureDir) {
            wheelGestureConsumed = false;
            risingDeltaFrames = 0;
          } else if (wheelGestureConsumed) {
            if (!hasDecayedSinceTrigger) {
              if (absDelta > peakDeltaSinceTrigger) {
                peakDeltaSinceTrigger = absDelta;
              } else if (absDelta <= peakDeltaSinceTrigger - 2) {
                hasDecayedSinceTrigger = true;
                minDeltaAfterDecay = absDelta;
              }
            } else {
              if (absDelta < minDeltaAfterDecay) {
                minDeltaAfterDecay = absDelta;
              }
              /* 2) Apenas el gesto anterior ya bajó de su pico y los dedos vuelven a empujar
                    hacia arriba en velocidad (incluso suave), liberar el siguiente paso en el acto */
              var reaccelerated =
                sinceTriggerMs >= minGestureGapMs &&
                ((risingDeltaFrames >= 2 && absDelta >= minDeltaAfterDecay + 3) ||
                  absDelta >= Math.max(45, minDeltaAfterDecay * 2.2));
              if (reaccelerated) {
                wheelGestureConsumed = false;
                risingDeltaFrames = 0;
              }
            }
          }

          lastWheelEventTs = now;
          prevWheelAbsDelta = absDelta;
          wheelGestureDir = dir;

          var targets = getAllStepTargets();
          if (!targets.length) return;

          var vh = window.innerHeight || document.documentElement.clientHeight || 800;
          var curY = window.scrollY;
          /* Si ya está deslizando en el mismo sentido, calcular el siguiente paso desde el destino
             actual para encadenar estrofas sin repetir ni frenar en la misma */
          var refY =
            isStepAnimating && activeDestinationY != null && dir === stepAnimDir
              ? activeDestinationY
              : curY;

          var firstY = targets[0];
          var lastY = targets[targets.length - 1];

          var inDownZone = dir > 0 && curY >= firstY - vh * captureVh && refY < lastY - 18;
          var inUpZone = dir < 0 && curY > firstY + 18 && refY <= lastY + vh * captureVh;

          if (!inDownZone && !inUpZone) {
            /* Si el usuario hace un gesto nuevo para salir de la última/primera estrofa, soltar suave */
            if (isStepAnimating && !wheelGestureConsumed) {
              cancelStepGlide();
            }
            return;
          }

          if (wheelGestureConsumed || (sinceTriggerMs < minGestureGapMs && dir === stepAnimDir)) {
            ev.preventDefault();
            return;
          }

          if (absDelta < 3) return;

          var nextIdx = findNextStepIndex(targets, refY, dir);
          if (nextIdx === -1) {
            if (isStepAnimating) cancelStepGlide();
            return;
          }

          ev.preventDefault();
          wheelGestureConsumed = true;
          lastStepTriggerTs = now;
          peakDeltaSinceTrigger = absDelta;
          hasDecayedSinceTrigger = false;
          minDeltaAfterDecay = absDelta;
          risingDeltaFrames = 0;
          animateScrollToY(targets[nextIdx], stepDuration, dir);
        },
        { passive: false }
      );

      window.addEventListener("keydown", function (ev) {
        if (editorActive || reduceMotion || isStepScrollBlockedOnDevice()) return;
        if (document.body.classList.contains("menu-open") || $("dialog[open]")) return;
        var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button" || tag === "a") return;

        var dir = 0;
        if (ev.key === "ArrowDown" || ev.key === "PageDown" || (ev.key === " " && !ev.shiftKey)) {
          dir = 1;
        } else if (ev.key === "ArrowUp" || ev.key === "PageUp" || (ev.key === " " && ev.shiftKey)) {
          dir = -1;
        }
        if (!dir) return;

        var targets = getAllStepTargets();
        var vh = window.innerHeight || document.documentElement.clientHeight || 800;
        var curY = window.scrollY;
        var refY =
          isStepAnimating && activeDestinationY != null && dir === stepAnimDir
            ? activeDestinationY
            : curY;
        var firstY = targets[0];
        var lastY = targets[targets.length - 1];

        var inDownZone = dir > 0 && curY >= firstY - vh * captureVh && refY < lastY - 18;
        var inUpZone = dir < 0 && curY > firstY + 18 && refY <= lastY + vh * captureVh;
        if (!inDownZone && !inUpZone) return;

        var now = performance.now();
        if (now - lastStepTriggerTs < 140 && dir === stepAnimDir) {
          ev.preventDefault();
          return;
        }

        var nextIdx = findNextStepIndex(targets, refY, dir);
        if (nextIdx === -1) return;

        ev.preventDefault();
        lastStepTriggerTs = now;
        animateScrollToY(targets[nextIdx], stepDuration, dir);
      });

      if (stepScrollCfg.imanSuaveTouch === true) {
        window.addEventListener(
          "touchstart",
          function () {
            touchActive = true;
            if (touchSettleTimer) window.clearTimeout(touchSettleTimer);
            cancelStepGlide();
          },
          { passive: true }
        );

        window.addEventListener(
          "touchend",
          function () {
            if (isStepScrollBlockedOnDevice()) return;
            touchActive = false;
            if (touchSettleTimer) window.clearTimeout(touchSettleTimer);
            touchSettleTimer = window.setTimeout(function () {
              if (touchActive || isStepAnimating) return;
              var targets = getAllStepTargets();
              var vh = window.innerHeight || document.documentElement.clientHeight || 800;
              var curY = window.scrollY;
              var firstY = targets[0];
              var lastY = targets[targets.length - 1];
              if (curY < firstY - vh * 0.24 || curY > lastY + vh * 0.24) return;

              var closestY = targets[0];
              var minDiff = Math.abs(curY - closestY);
              for (var i = 1; i < targets.length; i++) {
                var d = Math.abs(curY - targets[i]);
                if (d < minDiff) {
                  minDiff = d;
                  closestY = targets[i];
                }
              }
              if (minDiff > 14 && minDiff < vh * 0.26) {
                animateScrollToY(closestY, 560);
              }
            }, 170);
          },
          { passive: true }
        );
      }
    }

    /* 5. Modo Editor Visual Interactivo (?editar-linea o modoEditor: true) */
    if (editorActive) {
      var handles = [];
      function renderHandles() {
        handles.forEach(function (h) {
          h.remove();
        });
        handles = [];
        activePoints.forEach(function (pt, idx) {
          var h = document.createElement("div");
          h.className = "sutra-editor-handle";
          h.textContent = String(idx + 1);
          h.title = "Arrastrar punto " + (idx + 1) + " (Shift+Clic para eliminar)";
          h.style.left = pt.x + "%";
          h.style.top = pt.y + "%";

          h.addEventListener("pointerdown", function (ev) {
            if (ev.shiftKey && activePoints.length > 2) {
              activePoints.splice(idx, 1);
              rebuildGeometry();
              renderProgress(currentP);
              renderHandles();
              return;
            }
            ev.preventDefault();
            h.setPointerCapture(ev.pointerId);
            function onMove(moveEv) {
              var r = section.getBoundingClientRect();
              var nx = ((moveEv.clientX - r.left) / r.width) * 100;
              var ny = ((moveEv.clientY - r.top) / r.height) * 100;
              pt.x = Math.round(Math.min(98, Math.max(2, nx)));
              pt.y = Math.round(Math.min(100, Math.max(0, ny)));
              h.style.left = pt.x + "%";
              h.style.top = pt.y + "%";
              rebuildGeometry();
              renderProgress(currentP);
            }
            function onUp() {
              h.removeEventListener("pointermove", onMove);
              h.removeEventListener("pointerup", onUp);
            }
            h.addEventListener("pointermove", onMove);
            h.addEventListener("pointerup", onUp);
          });

          section.appendChild(h);
          handles.push(h);
        });
      }

      section.addEventListener("dblclick", function (ev) {
        if (ev.target.closest(".sutra-editor-handle")) return;
        var r = section.getBoundingClientRect();
        var nx = Math.round(((ev.clientX - r.left) / r.width) * 100);
        var ny = Math.round(((ev.clientY - r.top) / r.height) * 100);
        activePoints.push({ x: nx, y: ny });
        activePoints.sort(function (a, b) {
          return a.y - b.y;
        });
        rebuildGeometry();
        renderProgress(currentP);
        renderHandles();
      });

      var bar = document.createElement("div");
      bar.className = "sutra-editor-bar";
      bar.innerHTML =
        '<span>Editor de Línea Viva (doble clic suma punto · Shift+clic borra)</span><button type="button">Copiar puntos</button>';
      var copyBtn = $("button", bar);
      copyBtn.addEventListener("click", function () {
        var formatted =
          "puntos: [\n" +
          activePoints
            .map(function (pt, i) {
              return "    { x: " + pt.x + ", y: " + pt.y + " }" + (i < activePoints.length - 1 ? "," : "");
            })
            .join("\n") +
          "\n  ],";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(formatted);
        }
        copyBtn.textContent = "¡Copiado!";
        window.setTimeout(function () {
          copyBtn.textContent = "Copiar puntos";
        }, 1800);
      });
      document.body.appendChild(bar);
      renderHandles();
    }
  }

  /* 9b. Escena Fija "Inhalar / Exhalar" (Inicio y Astau) ----------------- */

  function initStickyScene() {
    var track = $("[data-sticky-scene]");
    if (!track) return;

    var stage = $(".sticky-scene__stage", track);
    var slides = $$("[data-sticky-slide]", track);
    var siteHeader = $(".header");

    if (!stage || !slides.length || reduceMotion) return;

    var n = slides.length;

    var isAstauPage =
      (document.body && document.body.dataset.page === "astau") || n === 3;

    var wmStops = isAstauPage
      ? [
          [130, 117, 103],
          [82, 112, 79],
          [91, 46, 68]
        ]
      : [
          [130, 117, 103],
          [82, 112, 79],
          [148, 72, 102],
          [91, 46, 68]
        ];

    var hdrStops = isAstauPage
      ? [
          [138, 130, 120],
          [108, 124, 102],
          [91, 46, 68]
        ]
      : [
          [138, 130, 120],
          [108, 124, 102],
          [136, 86, 108],
          [91, 46, 68]
        ];

    function clampVal(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }

    function smoothstepVal(edge0, edge1, x) {
      var t = clampVal((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function interpolateStops(stops, t) {
      if (!stops || !stops.length) return "rgb(91, 46, 68)";
      if (stops.length === 1) return "rgb(" + stops[0].join(", ") + ")";
      var scaled = clampVal(t, 0, 1) * (stops.length - 1);
      var idx = Math.min(stops.length - 2, Math.floor(scaled));
      var frac = smoothstepVal(0, 1, scaled - idx);
      var a = stops[idx];
      var b = stops[idx + 1];
      var r = Math.round(a[0] + (b[0] - a[0]) * frac);
      var g = Math.round(a[1] + (b[1] - a[1]) * frac);
      var bl = Math.round(a[2] + (b[2] - a[2]) * frac);
      return "rgb(" + r + ", " + g + ", " + bl + ")";
    }

    var smoothedP = null;
    var smoothedRotP = null;
    var settleRaf = null;

    function render(rect, p) {
      var wmColor = interpolateStops(wmStops, p);
      var hdrColor = interpolateStops(hdrStops, p);
      var rotProgress = smoothedRotP !== null ? smoothedRotP : p;

      stage.style.setProperty("--mark-color", wmColor);
      stage.style.setProperty("--mark-rot", (rotProgress * 5.5).toFixed(2) + "deg");

      if (siteHeader) {
        var inBand = rect.top <= 88 && rect.bottom >= 88;
        if (inBand) {
          siteHeader.style.setProperty("--header-logo-color", hdrColor);
        } else {
          siteHeader.style.removeProperty("--header-logo-color");
        }
      }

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
          alpha = 1 - smoothstepVal(0.48, 1.04, Math.abs(normDist));
          ty = -normDist * 20;
        }

        slide.style.opacity = alpha.toFixed(3);
        slide.style.transform = "translateY(" + ty.toFixed(1) + "px)";
        slide.style.pointerEvents = alpha > 0.6 ? "auto" : "none";
      });
    }

    function stepSmooth() {
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var rect = track.getBoundingClientRect();
      var scrollable = Math.max(1, rect.height - vh);
      var targetP = clampVal(-rect.top / scrollable, 0, 1);

      if (smoothedP === null) {
        smoothedP = targetP;
        smoothedRotP = targetP;
      }

      var diff = targetP - smoothedP;
      var rotDiff = targetP - smoothedRotP;

      if (Math.abs(diff) > 0.0004 || Math.abs(rotDiff) > 0.0004) {
        smoothedP += diff * 0.075;
        smoothedRotP += rotDiff * 0.035;
        render(rect, smoothedP);
        settleRaf = window.requestAnimationFrame(stepSmooth);
      } else {
        smoothedP = targetP;
        smoothedRotP = targetP;
        render(rect, smoothedP);
        settleRaf = null;
      }
    }

    function onScrollOrResize() {
      if (!settleRaf) {
        settleRaf = window.requestAnimationFrame(stepSmooth);
      }
    }

    stepSmooth();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
  }

  initSharedLayout();
  initAnalytics();
  initTracking();
  initHeader();
  initMenu();
  initMobileCta();
  initManifesto();
  initReveal();
  initIndexPreview();
  initIndexCarousel();
  initSchedule();
  initFaq();
  initGuideModals();
  initStickyScene();
  initSutraLine();
  initHeroVideo();
})();
