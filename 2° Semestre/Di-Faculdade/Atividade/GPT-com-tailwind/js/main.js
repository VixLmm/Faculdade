/* Aurora Estética — interações leves, sem dependências além do Bootstrap Bundle. */
(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');

  const header = document.querySelector('.site-header');
  const backToTop = document.querySelector('.back-to-top');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mantém o cabeçalho discreto ao rolar e revela o atalho de retorno ao topo.
  const updateScrollUI = () => {
    const scrolled = window.scrollY > 18;
    if (header) header.classList.toggle('is-scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 450);
  };
  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Destaca a página atual; links de âncora mantêm sua navegação normal.
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav .nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const linkFile = href.split('#')[0];
    const isCurrentPage = linkFile && linkFile === currentFile && !href.includes('#');
    if (isCurrentPage) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else if (link.hasAttribute('aria-current') && !isCurrentPage) {
      link.removeAttribute('aria-current');
    }
  });

  // Rolagem suave para âncoras locais, sem interferir em links de outra página.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      if (targetId.length > 1 && window.history.replaceState) window.history.replaceState(null, '', targetId);
    });
  });

  // IntersectionObserver evita animações de entrada custosas em scroll contínuo.
  const revealItems = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Atualiza o ano do rodapé automaticamente.
  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  // Validação nativa do Bootstrap com verificações adicionais para telefone e mensagem.
  const form = document.querySelector('#contactForm');
  if (form) {
    const phone = form.querySelector('#telefone');
    const message = form.querySelector('#mensagem');
    const feedback = document.querySelector('#formFeedback');

    const validatePhone = () => {
      if (!phone) return true;
      const digits = phone.value.replace(/\D/g, '');
      const valid = digits.length >= 10 && digits.length <= 13;
      phone.setCustomValidity(valid ? '' : 'Informe um telefone com DDD e pelo menos 10 dígitos.');
      return valid;
    };
    const validateMessage = () => {
      if (!message) return true;
      const valid = message.value.trim().length >= 10;
      message.setCustomValidity(valid ? '' : 'Escreva uma mensagem com pelo menos 10 caracteres.');
      return valid;
    };

    if (phone) phone.addEventListener('input', () => {
      validatePhone();
      if (phone.classList.contains('was-validated')) phone.reportValidity();
    });
    if (message) message.addEventListener('input', () => {
      validateMessage();
      if (message.classList.contains('was-validated')) message.reportValidity();
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      validatePhone();
      validateMessage();
      form.classList.add('was-validated');
      if (!form.checkValidity()) {
        event.stopPropagation();
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        if (feedback) feedback.classList.add('d-none');
        return;
      }
      if (feedback) {
        feedback.classList.remove('d-none');
        feedback.focus();
      }
    });
  }

  // Fecha o menu mobile depois que um link interno é escolhido, se o Bootstrap estiver disponível.
  document.querySelectorAll('#menuPrincipal a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      const menu = document.querySelector('#menuPrincipal');
      if (menu && menu.classList.contains('show') && window.bootstrap && window.bootstrap.Collapse) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });
})();
