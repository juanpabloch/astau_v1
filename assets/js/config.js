/* ==========================================================================
   ASTAU · Configuración
   Único archivo a editar para activar la analítica.
   ========================================================================== */

window.ASTAU_CONFIG = {
  /*
   * Analítica. Mientras "provider" esté vacío no se carga ningún script.
   *
   *   provider: "plausible" → siteId = dominio registrado en Plausible
   *                           src (opcional) = URL del script si es autoalojado
   *   provider: "umami"     → siteId = website ID, src = URL del script de Umami
   *   provider: "ga4"       → siteId = ID de medición (G-XXXXXXX).
   *                           GA4 usa cookies: sumar aviso de consentimiento.
   */
  analytics: {
    provider: "",
    siteId: "",
    src: ""
  }
};
