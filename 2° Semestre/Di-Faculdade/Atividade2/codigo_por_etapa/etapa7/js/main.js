/* Aurora Estética – JS compartilhado por todas as páginas.
   Cada init verifica se seus elementos existem antes de agir. */
(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tema claro/escuro ---------- */
  const THEME_KEY = 'aurora-theme';

  function readStoredTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }

  function storeTheme(value) {
    try { localStorage.setItem(THEME_KEY, value); } catch (e) { /* storage indisponível: ignora */ }
  }

  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function initTheme() {
    const saved = readStoredTheme();
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

    const btn = $('.theme-toggle');
    if (!btn) return;
    const sync = () => btn.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
    sync();
    btn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      storeTheme(next);
      sync();
    });
  }

  /* ---------- Menu responsivo ---------- */
  function initNav() {
    const toggle = $('.nav-toggle');
    const menu = $('#menu');
    if (!toggle || !menu) return;

    const setOpen = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });

    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  /* ---------- Link ativo conforme a página ---------- */
  function highlightCurrentLink() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    $$('.nav__link').forEach((link) => {
      if (link.getAttribute('href') === page) link.setAttribute('aria-current', 'page');
    });
  }

  /* ---------- Animação de entrada ao rolar ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length || prefersReducedMotion || !('IntersectionObserver' in window)) return;

    root.classList.add('js');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    items.forEach((el) => observer.observe(el));
  }

  /* ---------- Carrossel de depoimentos ---------- */
  function initCarousel() {
    const carousel = $('[data-carousel]');
    if (!carousel) return;

    const track = $('.carousel__track', carousel);
    const slides = $$('.carousel__slide', carousel);
    const viewport = $('.carousel__viewport', carousel);
    const prev = $('[data-carousel-prev]', carousel);
    const next = $('[data-carousel-next]', carousel);
    const pause = $('[data-carousel-pause]', carousel);
    const status = $('.carousel__status', carousel);
    const INTERVAL = 6000;

    let index = 0;
    let timer = null;
    let userPaused = prefersReducedMotion; // sem autoplay para quem prefere menos movimento

    function show(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + index * 100 + '%)';
      slides.forEach((s, n) => s.setAttribute('aria-hidden', String(n !== index)));
      status.textContent = (index + 1) + ' de ' + slides.length;
    }

    function stop() { clearInterval(timer); timer = null; }

    function start() {
      stop();
      if (!userPaused) timer = setInterval(() => show(index + 1), INTERVAL);
    }

    function setPaused(value) {
      userPaused = value;
      pause.setAttribute('aria-pressed', String(value));
      pause.textContent = value ? 'Retomar rotação' : 'Pausar rotação';
      // Com autoplay desligado, leitores de tela anunciam a troca de slides
      viewport.setAttribute('aria-live', value ? 'polite' : 'off');
      start();
    }

    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    pause.addEventListener('click', () => setPaused(!userPaused));

    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });

    show(0);
    setPaused(userPaused);
  }

  /* ---------- Modal de produtos (<dialog>) ---------- */
  function initProductDialog() {
    const dialog = $('#produto-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const title = $('#produto-titulo', dialog);
    const desc = $('#produto-desc', dialog);
    const list = $('#produto-lista', dialog);

    $$('[data-produto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        title.textContent = btn.dataset.titulo;
        desc.textContent = btn.dataset.descricao;
        list.replaceChildren(...btn.dataset.detalhes.split('|').map((text) => {
          const li = document.createElement('li');
          li.textContent = text;
          return li;
        }));
        dialog.showModal(); // Esc e foco preso são nativos
      });
    });

    $$('[data-dialog-close]', dialog).forEach((el) => el.addEventListener('click', () => dialog.close()));

    // Clique no fundo escurecido (o próprio <dialog>, pois o padding fica em .dialog__body)
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }

  /* ---------- Voltar ao topo ---------- */
  function initBackToTop() {
    const btn = $('.back-to-top');
    if (!btn) return;
    const update = () => { btn.hidden = window.scrollY < 400; };
    window.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0 }));
    update();
  }

  /* ---------- Ponto único de inicialização (versão parcial) ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNav();
    highlightCurrentLink();
    initReveal();
    initCarousel();
    initProductDialog();
    initBackToTop();
  });
})();
