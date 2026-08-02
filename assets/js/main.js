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
      /* Swap the anchor for a span rather than stripping its href. An <a>
         with no href is not a link — search engines flag it as uncrawlable
         and assistive tech still announces it as one. */
      var span = document.createElement("span");
      span.className = el.className + " is-placeholder";
      span.textContent = el.textContent;
      span.setAttribute("title", "Add this in assets/js/config.js");
      el.parentNode.replaceChild(span, el);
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
    if (CFG.HERO_BACKGROUND === "off") heroCanvas.remove();
    else window.initHeroBackground(heroCanvas);
  }

  /* ── Sticky nav ────────────────────────────────────────────────────── */

  var nav = document.getElementById("nav");
  var onScroll = function () {
    nav.classList.toggle("is-stuck", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Sticky mobile call-to-action ──────────────────────────────────────
     Up once the hero is gone, down again at the contact section so it never
     covers the form's own button. Translated off-screen is not the same as
     gone: it carries `inert` while it is down, or it stays in the tab order
     as an invisible control. */

  var callbar = document.getElementById("callbar");
  var small = window.matchMedia("(max-width: 900px)");

  if (callbar && "IntersectionObserver" in window) {
    var pastHero = false, reachedContact = false;

    function syncCallbar() {
      var up = small.matches && pastHero && !reachedContact;
      callbar.classList.toggle("is-up", up);
      if (up) callbar.removeAttribute("inert");
      else callbar.setAttribute("inert", "");
    }

    callbar.setAttribute("inert", "");

    var watch = function (el, set) {
      if (!el) return;
      new IntersectionObserver(function (entries) {
        set(entries[0]);
        syncCallbar();
      }, { threshold: 0 }).observe(el);
    };

    watch(document.querySelector(".hero"), function (e) { pastHero = !e.isIntersecting; });

    /* Not just "contact is on screen" — also everything below it. Testing
       intersection alone brought the bar back up over the perf strip and the
       footer, because contact had scrolled off the top. A negative top means
       we are past it, and past it is still done asking. */
    watch(document.getElementById("contact"), function (e) {
      reachedContact = e.isIntersecting || e.boundingClientRect.top < 0;
    });

    if (small.addEventListener) small.addEventListener("change", syncCallbar);
    else if (small.addListener) small.addListener(syncCallbar);
  }

  /* ── Staggered menu ────────────────────────────────────────────────── */

  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobile-menu");
  var menuPanel = menu.querySelector(".menu__panel");
  var menuOpen = false;
  var lastFocused = null;

  var FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

  function menuFocusables() {
    return Array.prototype.filter.call(
      menuPanel.querySelectorAll(FOCUSABLE),
      function (el) { return el.offsetParent !== null; }
    );
  }

  function setMenu(open) {
    if (open === menuOpen) return;
    menuOpen = open;

    nav.classList.toggle("is-menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");

    /* Closed, the panel is out of the tab order and hidden from screen
       readers. visibility:hidden covers older browsers; inert covers the
       rest. The reference left it focusable, so keyboard users tabbed
       straight into an invisible menu. */
    if (open) {
      menu.removeAttribute("inert");
      menu.removeAttribute("aria-hidden");
    } else {
      menu.setAttribute("inert", "");
      menu.setAttribute("aria-hidden", "true");
    }

    /* Hold the page still behind the panel. */
    document.body.style.overflow = open ? "hidden" : "";

    if (open) {
      lastFocused = document.activeElement;
      var first = menuFocusables()[0];
      if (first) setTimeout(function () { first.focus(); }, reduced ? 0 : 260);
    } else if (lastFocused && lastFocused.focus) {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  setMenu(false);
  menu.setAttribute("inert", "");
  menu.setAttribute("aria-hidden", "true");

  burger.addEventListener("click", function () { setMenu(!menuOpen); });

  /* A link, or the dimmed area beside the panel, both close it. */
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
    else if (!e.target.closest(".menu__panel")) setMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (!menuOpen) return;

    if (e.key === "Escape") { setMenu(false); return; }
    if (e.key !== "Tab") return;

    /* Keep Tab inside the panel while it is open. */
    var items = menuFocusables();
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

  /* The toggle only exists on small screens — don't strand an open panel
     when the viewport grows past the breakpoint. */
  var wide = window.matchMedia("(min-width: 901px)");
  var onWide = function (e) { if (e.matches) setMenu(false); };
  if (wide.addEventListener) wide.addEventListener("change", onWide);
  else if (wide.addListener) wide.addListener(onWide);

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

    /* Optional, so an empty box is fine. Filled, it only has to contain
       enough digits to be dialable — no format policing. People write
       numbers a dozen different ways and all of them are correct. */
    if (data.phone.trim() && data.phone.replace(/\D/g, "").length < 7) {
      setError("phone", "That looks short for a phone number — or leave it empty.");
      ok = false;
    } else setError("phone", "");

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
      phone: fd.get("phone") || "",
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
      d.phone ? "WhatsApp: " + d.phone : "",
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
