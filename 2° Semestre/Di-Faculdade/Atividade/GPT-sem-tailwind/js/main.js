/* Aurora Estética — JavaScript sem dependências */
(function () {
  "use strict";

  const SELECTORS = {
    menuToggle: ".nav-toggle",
    navigation: ".site-nav",
    themeToggle: ".theme-toggle",
    backToTop: ".back-to-top",
    slider: "[data-slider]",
    contactForm: "[data-contact-form]"
  };

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* O tema continua funcionando nesta sessão mesmo sem armazenamento. */
    }
  }

  function initThemeToggle() {
    const button = document.querySelector(SELECTORS.themeToggle);
    if (!button) return;

    const savedTheme = safeStorageGet("aurora-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.dataset.theme = savedTheme;
    }

    function updateThemeButton() {
      const isDark = document.documentElement.dataset.theme === "dark" ||
        (!document.documentElement.dataset.theme &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      button.setAttribute("aria-label", isDark ? "Ativar modo claro" : "Ativar modo escuro");
      button.setAttribute("aria-pressed", String(isDark));
    }

    button.addEventListener("click", function () {
      const current = document.documentElement.dataset.theme;
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const nextTheme = (current ? current === "dark" : systemDark) ? "light" : "dark";
      document.documentElement.dataset.theme = nextTheme;
      safeStorageSet("aurora-theme", nextTheme);
      updateThemeButton();
    });

    updateThemeButton();
  }

  function initMobileNavigation() {
    const toggle = document.querySelector(SELECTORS.menuToggle);
    const nav = document.querySelector(SELECTORS.navigation);
    if (!toggle || !nav) return;

    function closeMenu() {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      nav.classList.remove("is-open");
    }

    function openMenu() {
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      nav.classList.add("is-open");
    }

    toggle.addEventListener("click", function () {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      expanded ? closeMenu() : openMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    window.matchMedia("(min-width: 800px)").addEventListener("change", function (event) {
      if (event.matches) closeMenu();
    });
  }

  function initActiveNavigation() {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".site-nav__link").forEach(function (link) {
      const href = link.getAttribute("href");
      if (!href) return;
      const targetFile = href.split("#")[0] || currentFile;
      const isCurrentPage = targetFile === currentFile && !href.includes("#");
      if (isCurrentPage) link.setAttribute("aria-current", "page");
      else if (link.getAttribute("aria-current") === "page") link.removeAttribute("aria-current");
    });
  }

  function initBackToTop() {
    const button = document.querySelector(SELECTORS.backToTop);
    if (!button) return;

    function updateVisibility() {
      button.classList.toggle("is-visible", window.scrollY > 450);
    }

    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();
    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }

  function initRevealAnimations() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length || !("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach(function (element) { element.classList.add("is-revealed"); });
      return;
    }

    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver(function (entries, currentObserver) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    elements.forEach(function (element) { observer.observe(element); });
  }

  function initTestimonialSlider() {
    const slider = document.querySelector(SELECTORS.slider);
    if (!slider) return;

    const slides = Array.from(slider.querySelectorAll("[data-slide]"));
    const previousButton = slider.querySelector("[data-slide-prev]");
    const nextButton = slider.querySelector("[data-slide-next]");
    const pauseButton = slider.querySelector("[data-slide-pause]");
    const count = slider.querySelector("[data-slide-count]");
    const progress = slider.querySelector("[data-slide-progress]");
    if (slides.length < 2 || !previousButton || !nextButton || !pauseButton) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let currentIndex = 0;
    let timerId = null;
    let paused = reducedMotion || document.hidden;
    const intervalMs = 6500;

    function renderSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        const active = slideIndex === currentIndex;
        slide.hidden = !active;
        slide.classList.toggle("is-active", active);
      });
      if (count) count.textContent = String(currentIndex + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
      if (progress) progress.style.width = ((currentIndex + 1) / slides.length * 100) + "%";
    }

    function stopAutoplay() {
      if (timerId !== null) window.clearInterval(timerId);
      timerId = null;
    }

    function startAutoplay() {
      stopAutoplay();
      if (paused || reducedMotion) return;
      timerId = window.setInterval(function () { renderSlide(currentIndex + 1); }, intervalMs);
    }

    function setPaused(nextPaused) {
      paused = nextPaused;
      pauseButton.setAttribute("aria-pressed", String(paused));
      pauseButton.setAttribute("aria-label", paused ? "Retomar troca automática" : "Pausar troca automática");
      pauseButton.textContent = paused ? "▶" : "Ⅱ";
      if (paused) stopAutoplay();
      else startAutoplay();
    }

    previousButton.addEventListener("click", function () { renderSlide(currentIndex - 1); startAutoplay(); });
    nextButton.addEventListener("click", function () { renderSlide(currentIndex + 1); startAutoplay(); });
    pauseButton.addEventListener("click", function () { setPaused(!paused); });

    slider.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(currentIndex - 1);
        startAutoplay();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(currentIndex + 1);
        startAutoplay();
      }
    });

    slider.addEventListener("mouseenter", stopAutoplay);
    slider.addEventListener("mouseleave", startAutoplay);
    slider.addEventListener("focusin", stopAutoplay);
    slider.addEventListener("focusout", function (event) {
      if (!slider.contains(event.relatedTarget)) startAutoplay();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    renderSlide(0);
    setPaused(paused);
  }

  function initContactForm() {
    const form = document.querySelector(SELECTORS.contactForm);
    if (!form) return;

    const status = form.querySelector("[data-form-status]");
    const fields = {
      nome: form.elements.namedItem("nome"),
      email: form.elements.namedItem("email"),
      telefone: form.elements.namedItem("telefone"),
      mensagem: form.elements.namedItem("mensagem")
    };

    const errorMessages = {
      nome: "Informe seu nome (pelo menos 2 caracteres).",
      email: "Digite um e-mail válido.",
      telefone: "Informe um telefone com DDD e pelo menos 10 dígitos.",
      mensagem: "Escreva uma mensagem com pelo menos 10 caracteres."
    };

    function getError(fieldName) {
      const field = fields[fieldName];
      const value = field.value.trim();
      if (!value) return errorMessages[fieldName];
      if (fieldName === "nome" && value.length < 2) return errorMessages.nome;
      if (fieldName === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return errorMessages.email;
      if (fieldName === "telefone" && value.replace(/\D/g, "").length < 10) return errorMessages.telefone;
      if (fieldName === "mensagem" && value.length < 10) return errorMessages.mensagem;
      return "";
    }

    function showFieldError(fieldName, message) {
      const field = fields[fieldName];
      const error = form.querySelector("#" + fieldName + "-erro");
      if (message) {
        field.setAttribute("aria-invalid", "true");
        if (error) error.textContent = message;
      } else {
        field.removeAttribute("aria-invalid");
        if (error) error.textContent = "";
      }
    }

    Object.keys(fields).forEach(function (fieldName) {
      fields[fieldName].addEventListener("blur", function () {
        showFieldError(fieldName, getError(fieldName));
      });
      fields[fieldName].addEventListener("input", function () {
        if (fields[fieldName].hasAttribute("aria-invalid")) {
          showFieldError(fieldName, getError(fieldName));
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      let firstInvalid = null;

      Object.keys(fields).forEach(function (fieldName) {
        const message = getError(fieldName);
        showFieldError(fieldName, message);
        if (message && !firstInvalid) firstInvalid = fields[fieldName];
      });

      if (firstInvalid) {
        if (status) {
          status.textContent = "Revise os campos indicados antes de enviar.";
          status.className = "form-status is-visible is-error";
        }
        firstInvalid.focus();
        return;
      }

      if (status) {
        status.textContent = "Mensagem validada! Este é um envio demonstrativo: nenhum dado foi transmitido. Para receber contatos, conecte um serviço de formulário ou backend.";
        status.className = "form-status is-visible";
        status.focus();
      }
      form.reset();
      Object.keys(fields).forEach(function (fieldName) { showFieldError(fieldName, ""); });
    });
  }

  function initDialog() {
    const dialog = document.querySelector(".site-dialog");
    if (!dialog) return;
    const closeButton = dialog.querySelector(".site-dialog__close");
    const openButtons = document.querySelectorAll("[data-open-dialog]");
    openButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        if (typeof dialog.showModal === "function") dialog.showModal();
      });
    });
    if (closeButton) closeButton.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    /* O elemento dialog mantém suporte nativo a Esc e foco modal no navegador. */
  }

  function initCurrentYear() {
    document.querySelectorAll("[data-current-year]").forEach(function (element) {
      element.textContent = String(new Date().getFullYear());
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initMobileNavigation();
    initActiveNavigation();
    initBackToTop();
    initRevealAnimations();
    initTestimonialSlider();
    initContactForm();
    initDialog();
    initCurrentYear();
  });
}());
