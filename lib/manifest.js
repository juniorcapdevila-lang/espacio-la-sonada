/* Datos de la marca. Editá acá los textos, teléfono, redes y galerías —
   el resto del sitio los lee desde window.__BRAND__. No hace falta tocar
   index.html para cambiar un precio, un texto o agregar una foto de eventos. */
(function () {
  "use strict";

  window.__BRAND__ = {
    name: "Espacio la Soñada",
    tagline: "Familia lomense, 20 años de trayectoria alquilando quintas",
    zone: "Zona Sur · Buenos Aires, Argentina",

    // TODO: reemplazar por el número real en formato internacional sin espacios ni signos (ej: 5491122334455)
    whatsapp: "5491100000000",
    whatsappMessage: "Hola! Quiero consultar por Espacio la Soñada.",

    // TODO: reemplazar por las URLs reales de Instagram y TikTok
    instagram: "https://instagram.com/lasonadaeventos",
    tiktok: "https://tiktok.com/@lasonadaeventos",

    // TODO: reemplazar por el ID público real del calendario de Google Calendar del cliente.
    // Cómo conseguirlo: Google Calendar → Configuración del calendario → "Integrar calendario" → "ID de calendario".
    // El calendario debe estar configurado como público para que el embed funcione.
    googleCalendarId: "espaciolasonada@gmail.com"
  };
})();
