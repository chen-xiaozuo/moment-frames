/* MOMENT — shared interactions */
(function () {
  "use strict";

  function initNav() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector("#site-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function initNewsletter() {
    const form = document.querySelector("[data-newsletter]");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const note = form.querySelector("[data-form-note]");
      const value = input ? input.value.trim() : "";

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        if (note) note.textContent = "Please enter a valid email address.";
        if (input) input.focus();
        return;
      }

      form.innerHTML = '<p style="font-size:14px">Thanks — you’re on the list. Check your inbox for a note from the studio.</p>';
      if (note) note.textContent = "One email a month. No noise, unsubscribe anytime.";
    });
  }

  function initYear() {
    const year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function boot() {
    initNav();
    initNewsletter();
    initYear();

    if (window.MOMENT_CART) window.MOMENT_CART.updateBadges();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();