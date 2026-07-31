/* ══════════════════════════════════════════════════════════════════════
   NASS Digital Studio — behaviour
   No dependencies. Everything degrades gracefully without JS.
   ══════════════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  var CFG = window.NASS_CONFIG || {};
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── WhatsApp links ────────────────────────────────────────────────── */

  function waLink(message) {
    var num = String(CFG.WHATSAPP || "").replace(/\D/g, "");
    if (!num) return null;
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(message || "");
  }

  document.querySelectorAll("[data-whatsapp]").forEach(function (el) {
    var url = waLink(el.getAttribute("data-wa-message"));
    if (url) {
      el.setAttribute("href", url);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    } else {
      /* No number configured yet — send people to the form rather than a dead link. */
      el.setAttribute("href", "#contact-form");
      el.setAttribute("title", "Add your WhatsApp number in assets/js/config.js");
    }
  });

  /* ── Contact details from config ───────────────────────────────────── */

  var CONTACT = {
    email:     { value: CFG.EMAIL,     href: function (v) { return "mailto:" + v; } },
    instagram: { value: CFG.INSTAGRAM, href: function (v) { return v; }, label: handle },
    linkedin:  { value: CFG.LINKEDIN,  href: function (v) { return v; } },
    behance:   { value: CFG.BEHANCE,   href: function (v) { return v; } }
  };

  function handle(url) {
    var last = String(url).replace(/\/+$/, "").split("/").pop();
    return last ? "@" + last : url;
  }

  document.querySelectorAll("[data-contact]").forEach(function (el) {
    var entry = CONTACT[el.getAttribute("data-contact")];
    if (!entry || !entry.value) {
      el.classList.add("is-placeholder");
      el.setAttribute("title", "Add this in assets/js/config.js");
      el.removeAttribute("href");
      return;
    }
    el.setAttribute("href", entry.href(entry.value));
    /* Only rewrite the label for elements that show the value itself. */
    if (entry.label && /^@|@.+\./.test(el.textContent.trim())) {
      el.textContent = entry.label(entry.value);
    } else if (el.getAttribute("data-contact") === "email" && el.textContent.indexOf("@") > -1) {
      el.textContent = entry.value;
    }
  });

  /* ── Hero background ───────────────────────────────────────────────── */

  var heroCanvas = document.getElementById("hero-canvas");
  if (heroCanvas && typeof window.initHeroBackground === "function") {
    var variant = CFG.HERO_BACKGROUND || "ribbons";
    if (variant === "off") heroCanvas.remove();
    else window.initHeroBackground(heroCanvas, variant);
  }

  /* ── Sticky nav ────────────────────────────────────────────────────── */

  var nav = document.getElementById("nav");
  var onScroll = function () {
    nav.classList.toggle("is-stuck", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Mobile menu ───────────────────────────────────────────────────── */

  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobile-menu");

  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
  }

  burger.addEventListener("click", function () {
    setMenu(burger.getAttribute("aria-expanded") !== "true");
  });
  menu.addEventListener("click", function (e) {
    if (e.target.tagName === "A") setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* ── Reveal on scroll ──────────────────────────────────────────────── */

  var revealables = document.querySelectorAll("[data-reveal]");

  if (reduced || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.06 });

    /* Stagger siblings so grids and lists cascade instead of popping. */
    var groups = new Map();
    revealables.forEach(function (el) {
      var parent = el.parentElement;
      var i = groups.get(parent) || 0;
      groups.set(parent, i + 1);
      el.style.setProperty("--d", Math.min(i, 5) * 90 + "ms");
      io.observe(el);
    });
  }

  /* ── Beirut clock ──────────────────────────────────────────────────── */

  var clocks = document.querySelectorAll("[data-beirut-time]");
  if (clocks.length) {
    var tick = function () {
      var t;
      try {
        t = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Beirut", hour: "2-digit", minute: "2-digit", hour12: false
        }).format(new Date());
      } catch (err) {
        return; /* very old browser — leave the dash */
      }
      clocks.forEach(function (el) { el.textContent = t; });
    };
    tick();
    setInterval(tick, 30000);
  }

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ── Contact form ──────────────────────────────────────────────────── */

  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = form.querySelector(".form__status");

  function setError(name, msg) {
    var input = form.querySelector("[name='" + name + "']");
    var slot = form.querySelector("[data-err-for='" + name + "']");
    if (slot) slot.textContent = msg || "";
    if (input) {
      if (msg) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  function validate(data) {
    var ok = true;

    if (!data.name.trim()) { setError("name", "Please tell us your name."); ok = false; }
    else setError("name", "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) {
      setError("email", "Please enter an email we can reply to.");
      ok = false;
    } else setError("email", "");

    if (data.message.trim().length < 10) {
      setError("message", "A sentence or two is enough — just a little more.");
      ok = false;
    } else setError("message", "");

    return ok;
  }

  function readForm() {
    var fd = new FormData(form);
    return {
      name: fd.get("name") || "",
      email: fd.get("email") || "",
      business: fd.get("business") || "",
      type: fd.get("type") || "",
      budget: fd.get("budget") || "",
      message: fd.get("message") || "",
      trap: fd.get("_website") || ""
    };
  }

  function composeMessage(d) {
    return [
      "New website enquiry",
      "",
      "Name: " + d.name,
      "Email: " + d.email,
      d.business ? "Business: " + d.business : "",
      "Needs: " + d.type,
      "Budget: " + d.budget,
      "",
      d.message
    ].filter(Boolean).join("\n");
  }

  function say(msg, kind) {
    status.textContent = msg;
    status.classList.toggle("is-ok", kind === "ok");
    status.classList.toggle("is-bad", kind === "bad");
  }

  /* No endpoint configured → hand the enquiry to WhatsApp or the mail app,
     pre-filled, so it still reaches a real inbox. */
  function fallback(d) {
    var body = composeMessage(d);
    var wa = waLink(body);
    if (wa) {
      window.open(wa, "_blank", "noopener");
      say("Opening WhatsApp with your message ready to send.", "ok");
      return;
    }
    if (CFG.EMAIL) {
      window.location.href =
        "mailto:" + CFG.EMAIL +
        "?subject=" + encodeURIComponent("Website enquiry — " + d.name) +
        "&body=" + encodeURIComponent(body);
      say("Opening your email app with the enquiry ready to send.", "ok");
      return;
    }
    say("This form isn't connected yet — add FORM_ENDPOINT, WHATSAPP or EMAIL in assets/js/config.js.", "bad");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = readForm();

    if (d.trap) return;                       /* bot filled the honeypot */
    if (!validate(d)) {
      say("Please check the highlighted fields.", "bad");
      var bad = form.querySelector("[aria-invalid='true']");
      if (bad) bad.focus();
      return;
    }

    if (!CFG.FORM_ENDPOINT) { fallback(d); return; }

    form.classList.add("is-sending");
    say("Sending…");

    fetch(CFG.FORM_ENDPOINT, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new FormData(form)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("Bad response " + res.status);
        form.reset();
        say("Thank you — your enquiry is with us. We'll reply shortly.", "ok");
      })
      .catch(function () {
        say("Something went wrong sending that. Try WhatsApp instead — we'll get it right away.", "bad");
      })
      .finally(function () {
        form.classList.remove("is-sending");
      });
  });

  /* Clear an error as soon as the person starts fixing it. */
  form.addEventListener("input", function (e) {
    if (e.target.name) setError(e.target.name, "");
  });
})();
