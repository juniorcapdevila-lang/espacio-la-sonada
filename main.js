/* Espacio la Soñada — entry point.
   IIFE clásico (sin módulos) para que funcione igual abriendo index.html
   con doble clic, por FTP o en cualquier hosting. Ver 01-stack-and-conventions
   del skill de referencia si hace falta recordar por qué. */
(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(sel, scope) { return (scope || document).querySelector(sel); }
  function $$(sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); }
  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  /* ---------------------------------------------------------------
     Datos de marca → todos los enlaces de WhatsApp / Instagram / TikTok
     se completan desde lib/manifest.js. Si cambian el número o la red,
     alcanza con editar ese archivo una sola vez.
     --------------------------------------------------------------- */
  function applyBrandLinks() {
    var waHref = "https://wa.me/" + data.whatsapp + "?text=" + encodeURIComponent(data.whatsappMessage || "");
    $$("[data-whatsapp-link]").forEach(function (el) { el.href = waHref; });
    $$("[data-instagram-link]").forEach(function (el) { el.href = data.instagram; });
    $$("[data-tiktok-link]").forEach(function (el) { el.href = data.tiktok; });
  }

  /* ---------------------------------------------------------------
     Nav: sólida al hacer scroll + menú móvil
     --------------------------------------------------------------- */
  function initNav() {
    var nav = $("[data-nav]");
    if (!nav) return;
    var onScroll = function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var burger = $("[data-nav-burger]");
    var mobile = $("[data-nav-mobile]");
    if (!burger || !mobile) return;
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!open));
      mobile.dataset.open = String(!open);
      mobile.setAttribute("aria-hidden", String(open));
      document.body.style.overflow = open ? "" : "hidden";
    });
    $$(".nav-link, .nav-whatsapp-btn", mobile).forEach(function (link) {
      link.addEventListener("click", function () {
        burger.setAttribute("aria-expanded", "false");
        mobile.dataset.open = "false";
        mobile.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      });
    });
  }

  /* Anclas con offset para compensar el nav fijo */
  function initSmoothAnchors() {
    var NAV_OFFSET = 76;
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------------------------------------------------------------
     Reveals al hacer scroll (con red de seguridad a los 6s)
     --------------------------------------------------------------- */
  function initReveals() {
    var els = $$("[data-reveal]");
    if (!els.length) return;
    if (typeof IntersectionObserver === "undefined") {
      els.forEach(function (el) { el.classList.add("is-revealed"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      $$("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-revealed");
      });
    }, 6000);
  }

  /* ---------------------------------------------------------------
     Marquee infinito (duplica el track y anima con CSS)
     --------------------------------------------------------------- */
  function initMarquee() {
    var track = $("[data-marquee]");
    if (!track) return;
    var clone = track.cloneNode(true);
    clone.removeAttribute("data-marquee");
    track.parentNode.appendChild(clone);

    var speed = 46; // px/seg
    var styleTag = document.createElement("style");
    document.head.appendChild(styleTag);

    function setup() {
      var distance = track.scrollWidth + 18; // + gap
      var duration = Math.max(12, distance / speed);
      styleTag.textContent =
        "@keyframes marqueeScroll{to{transform:translateX(-" + distance + "px);}}" +
        ".marquee-track{animation:marqueeScroll " + duration + "s linear infinite;}";
    }
    setup();
    var to;
    window.addEventListener("resize", function () {
      clearTimeout(to);
      to = setTimeout(setup, 250);
    });
  }

  /* ---------------------------------------------------------------
     Tilt 3D sutil en tarjetas del wizard y de la galería
     --------------------------------------------------------------- */
  function initTilt() {
    if (!fineHover) return;
    var MAX = 6;
    $$(".wizard-card-summary, .gallery-item").forEach(function (card) {
      card.classList.add("has-tilt");
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = -py * MAX; ty = px * MAX;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      card.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
        card.style.setProperty("--rx", cx.toFixed(2) + "deg");
        card.style.setProperty("--ry", cy.toFixed(2) + "deg");
        raf = (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  /* ---------------------------------------------------------------
     Botones magnéticos (CTA principal del hero + WhatsApp flotante)
     --------------------------------------------------------------- */
  function initMagnetic() {
    if (!fineHover) return;
    $$("[data-magnetic]").forEach(function (el) {
      var strength = parseFloat(el.dataset.magneticStrength || "0.25");
      var inner = document.createElement("span");
      inner.className = "magnetic-inner";
      while (el.firstChild) inner.appendChild(el.firstChild);
      el.appendChild(inner);
      el.classList.add("has-magnetic");
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) - r.width / 2) * strength;
        ty = ((e.clientY - r.top) - r.height / 2) * strength;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      el.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        inner.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
        raf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  /* ---------------------------------------------------------------
     Selector de experiencia: marca el chip elegido y, si se abre una
     tarjeta, cierra la otra para que el flujo se sienta como un paso
     a paso (funciona igual sin JS: son <details> nativos).
     --------------------------------------------------------------- */
  function initWizard() {
    var cards = $$("[data-wizard-card]");
    cards.forEach(function (card) {
      card.addEventListener("toggle", function () {
        if (card.open) {
          cards.forEach(function (other) { if (other !== card) other.open = false; });
        }
      });
      $$("[data-chip-group] .chip", card).forEach(function (chip) {
        chip.addEventListener("click", function () {
          $$(".chip", chip.parentNode).forEach(function (c) { c.classList.remove("is-active"); });
          chip.classList.add("is-active");
        });
      });
    });
  }

  /* ---------------------------------------------------------------
     Botón "Solicitar presupuesto personalizado" — placeholder.
     TODO: conectar a WhatsApp (con el tipo de evento / días elegidos
     precargados en el mensaje) o a un formulario propio. Por ahora
     no navega a ningún lado, sólo confirma que se recibió el click.
     --------------------------------------------------------------- */
  function initBudgetCta() {
    $$("[data-budget-cta]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var note = btn.parentNode.querySelector("[data-budget-note]");
        if (!note) return;
        note.textContent = "¡Gracias! Muy pronto vas a poder enviar tu pedido directo desde acá. Mientras tanto, escribinos por WhatsApp y te respondemos al toque.";
        note.hidden = false;
      });
    });
  }

  /* ---------------------------------------------------------------
     Lightbox simple para la galería de fotos
     --------------------------------------------------------------- */
  function initLightbox() {
    var box = $("[data-lightbox]");
    var boxImg = $("[data-lightbox-img]");
    var closeBtn = $("[data-lightbox-close]");
    if (!box || !boxImg) return;

    function open(src, alt) {
      boxImg.src = src;
      boxImg.alt = alt || "";
      box.dataset.open = "true";
      box.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function close() {
      box.dataset.open = "false";
      box.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      boxImg.src = "";
    }
    $$(".gallery-item img").forEach(function (img) {
      img.parentElement.addEventListener("click", function () { open(img.src, img.alt); });
    });
    closeBtn.addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  /* Año del footer */
  function initYear() {
    var el = $("[data-year]");
    if (el) el.textContent = new Date().getFullYear();
  }

  function boot() {
    safe(applyBrandLinks, "applyBrandLinks");
    safe(initNav, "initNav");
    safe(initSmoothAnchors, "initSmoothAnchors");
    safe(initReveals, "initReveals");
    safe(initMarquee, "initMarquee");
    safe(initTilt, "initTilt");
    safe(initMagnetic, "initMagnetic");
    safe(initWizard, "initWizard");
    safe(initBudgetCta, "initBudgetCta");
    safe(initLightbox, "initLightbox");
    safe(initYear, "initYear");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
