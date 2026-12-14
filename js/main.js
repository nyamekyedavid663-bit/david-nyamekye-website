/* ============================================================
   David Nyamekye — shared script
   Mobile navigation, FAQ accordion, scroll reveals, contact form.
   No dependencies.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    var closeNav = function () {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      nav.classList.toggle("open", !open);
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
    });

    // Close after choosing a destination.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    // Escape, then focus returns to the toggle.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeNav();
        toggle.focus();
      }
    });

    // Click outside the header closes the menu.
    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!event.target.closest(".site-header")) closeNav();
    });

    // Reset when growing to desktop width.
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  /* ---------- FAQ accordion ---------- */
  var faqButtons = document.querySelectorAll(".faq-q");

  Array.prototype.forEach.call(faqButtons, function (button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;

    button.setAttribute("aria-expanded", "false");
    panel.style.maxHeight = "0px";

    button.addEventListener("click", function () {
      var isOpen = button.getAttribute("aria-expanded") === "true";

      // One panel at a time keeps the list compact.
      Array.prototype.forEach.call(faqButtons, function (other) {
        if (other === button) return;
        var otherPanel = document.getElementById(other.getAttribute("aria-controls"));
        other.setAttribute("aria-expanded", "false");
        if (otherPanel) otherPanel.style.maxHeight = "0px";
      });

      button.setAttribute("aria-expanded", isOpen ? "false" : "true");
      panel.style.maxHeight = isOpen ? "0px" : panel.scrollHeight + "px";
    });
  });

  // Keep open answers correctly sized after reflow.
  window.addEventListener("resize", function () {
    Array.prototype.forEach.call(faqButtons, function (button) {
      if (button.getAttribute("aria-expanded") !== "true") return;
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
    });
  });

  /* ---------- Scroll reveal ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var revealItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    Array.prototype.forEach.call(revealItems, function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    Array.prototype.forEach.call(revealItems, function (item) {
      observer.observe(item);
    });
  }

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = document.getElementById("contact-form");

  if (form) {
    var action = (form.getAttribute("action") || "").trim();
    var address = action.replace(/^mailto:/i, "").split("?")[0].trim();
    var status = document.getElementById("form-status");

    var endpoint = (form.getAttribute("data-formspree") || "").trim();
    var live = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint);

    if (live) {
      // Formspree is set up: send the message in the background.
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var btn = form.querySelector("button[type=submit]");
        btn.disabled = true;
        if (status) status.textContent = "Sending…";
        fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error("failed"); form.reset(); if (status) status.textContent = "Thank you! Your message was sent. I’ll reply soon."; })
          .catch(function () { if (status) status.textContent = "Sorry, that didn’t send. Please email " + address + " or use WhatsApp."; })
          .then(function () { btn.disabled = false; });
      });
    } else if (address.indexOf("@") > 0) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();

        var field = function (name, fallback) {
          var el = form.elements.namedItem(name);
          return el && typeof el.value === "string" ? el.value.trim() : (fallback || "");
        };

        var name = field("name");
        var email = field("email");
        var message = field("message");
        var subject = "Website enquiry from " + name;
        var body = "Name: " + name + "\r\nEmail: " + email + "\r\n\r\n" + message;

        window.location.href =
          "mailto:" + address +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);

        if (status) {
          status.textContent =
            "Opening your email app. If nothing happens, write to " + address + " directly.";
        }
      });
    }
  }

  /* ---------- Footer year ---------- */
  var year = new Date().getFullYear();
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (node) {
    node.textContent = year;
  });
})();
