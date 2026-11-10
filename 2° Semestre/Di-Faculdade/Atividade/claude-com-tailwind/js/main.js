/*
 * Aurora Estética — main.js
 * JavaScript puro (sem jQuery). O mesmo arquivo roda em todas as páginas,
 * por isso cada módulo verifica se os elementos dele existem antes de agir.
 * Depende apenas do bundle do Bootstrap (carregado antes, com defer).
 */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Dados dos tratamentos, usados no modal da página tratamentos.html */
  const TRATAMENTOS = {
    'limpeza-de-pele': {
      titulo: 'Limpeza de pele profunda',
      categoria: 'Facial',
      imagem: 'https://placehold.co/800x500/FFE0EC/9C1149?text=Limpeza+de+pele',
      descricao: 'Higienização, esfoliação, extração de cravos e hidratação adaptadas ao seu tipo de pele. Remove impurezas acumuladas e prepara a pele para receber melhor os cuidados de casa.',
      indicacao: 'Todos os tipos de pele, inclusive oleosa e com tendência a acne',
      duracao: '1h30',
      sessoes: 'A cada 30 a 45 dias',
      retorno: 'Imediato (vermelhidão leve pode durar algumas horas)'
    },
    'peeling-quimico': {
      titulo: 'Peeling químico',
      categoria: 'Facial',
      imagem: 'https://placehold.co/800x500/FFE8DF/C2410C?text=Peeling+quimico',
      descricao: 'Aplicação controlada de ácidos que renovam as camadas superficiais da pele. O tipo e a concentração do ácido são definidos na avaliação, conforme o objetivo e a sensibilidade da sua pele.',
      indicacao: 'Manchas, textura irregular, marcas de acne e linhas finas',
      duracao: '45 min',
      sessoes: '3 a 6 sessões, com intervalo de 15 a 30 dias',
      retorno: 'Imediato, com descamação leve por alguns dias e uso obrigatório de protetor solar'
    },
    'microagulhamento': {
      titulo: 'Microagulhamento',
      categoria: 'Facial',
      imagem: 'https://placehold.co/800x500/CCFBF1/0F766E?text=Microagulhamento',
      descricao: 'Microperfurações controladas estimulam a produção natural de colágeno e melhoram a absorção de ativos aplicados durante a sessão.',
      indicacao: 'Cicatrizes de acne, poros dilatados, flacidez leve e textura',
      duracao: '1h',
      sessoes: '3 a 4 sessões, com intervalo de 30 dias',
      retorno: '24 a 48 horas de vermelhidão e sensibilidade'
    },
    'toxina-botulinica': {
      titulo: 'Toxina botulínica',
      categoria: 'Facial',
      imagem: 'https://placehold.co/800x500/FFE0EC/9C1149?text=Toxina+botulinica',
      descricao: 'Procedimento médico que suaviza linhas de expressão da testa, entre as sobrancelhas e ao redor dos olhos, preservando a naturalidade dos movimentos. Realizado exclusivamente pela nossa médica responsável.',
      indicacao: 'Linhas de expressão dinâmicas',
      duracao: '30 min',
      sessoes: 'Efeito médio de 4 a 6 meses, com revisão em 15 dias',
      retorno: 'Imediato, evitando deitar e fazer exercícios nas primeiras 4 horas'
    },
    'preenchimento': {
      titulo: 'Preenchimento com ácido hialurônico',
      categoria: 'Facial',
      imagem: 'https://placehold.co/800x500/FFE8DF/C2410C?text=Preenchimento',
      descricao: 'Repõe volume e define contornos de forma sutil, em regiões como lábios, olheiras, malar e mandíbula. Planejamento feito a partir das proporções do seu rosto.',
      indicacao: 'Perda de volume, sulcos e definição de contorno',
      duracao: '45 min a 1h',
      sessoes: 'Geralmente 1 sessão, com duração média de 9 a 18 meses',
      retorno: 'Imediato, com possível inchaço leve por 2 a 5 dias'
    },
    'bioestimulador': {
      titulo: 'Bioestimulador de colágeno',
      categoria: 'Facial',
      imagem: 'https://placehold.co/800x500/CCFBF1/0F766E?text=Bioestimulador',
      descricao: 'Substâncias aplicadas na pele que estimulam o próprio organismo a produzir colágeno, melhorando firmeza e qualidade da pele de forma gradual.',
      indicacao: 'Flacidez facial e corporal, prevenção do envelhecimento',
      duracao: '45 min',
      sessoes: '2 a 3 sessões, com intervalo de 30 a 60 dias',
      retorno: 'Imediato, seguindo as orientações de massagem em casa'
    },
    'drenagem-linfatica': {
      titulo: 'Drenagem linfática',
      categoria: 'Corporal',
      imagem: 'https://placehold.co/800x500/FFE0EC/9C1149?text=Drenagem+linfatica',
      descricao: 'Massagem com movimentos suaves e ritmados que estimula a circulação linfática, reduz a retenção de líquidos e traz sensação de leveza.',
      indicacao: 'Retenção de líquidos, pernas cansadas e pós-operatório (com liberação médica)',
      duracao: '1h',
      sessoes: '1 a 2 vezes por semana, conforme o objetivo',
      retorno: 'Imediato'
    },
    'radiofrequencia': {
      titulo: 'Radiofrequência corporal',
      categoria: 'Corporal',
      imagem: 'https://placehold.co/800x500/FFE8DF/C2410C?text=Radiofrequencia',
      descricao: 'Aquecimento controlado das camadas profundas da pele, que estimula colágeno e melhora a firmeza de regiões como abdômen, braços e coxas.',
      indicacao: 'Flacidez corporal e aspecto da celulite',
      duracao: '50 min',
      sessoes: '8 a 10 sessões, semanais',
      retorno: 'Imediato'
    },
    'depilacao-laser': {
      titulo: 'Depilação a laser',
      categoria: 'Corporal',
      imagem: 'https://placehold.co/800x500/CCFBF1/0F766E?text=Depilacao+a+laser',
      descricao: 'Redução progressiva dos pelos com tecnologia a laser registrada na Anvisa e parâmetros ajustados ao seu fototipo.',
      indicacao: 'Homens e mulheres, diversos fototipos (avaliados antes da primeira sessão)',
      duracao: '15 min a 1h, conforme a área',
      sessoes: '6 a 10 sessões, com intervalo de 30 a 60 dias',
      retorno: 'Imediato, evitando sol na área tratada'
    }
  };

  /* ---------- Header muda de estilo ao rolar ---------- */
  function initHeaderScroll() {
    const header = document.getElementById('siteHeader');
    if (!header) return;

    let ticking = false;
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();
  }

  /* ---------- Destaca o link da página atual ---------- */
  function initActiveLink() {
    const current = window.location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.site-header .nav-link').forEach((link) => {
      const target = link.getAttribute('href');
      if (target === current) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------- Rolagem suave para âncoras internas ---------- */
  function initSmoothScroll() {
    const menu = document.getElementById('menuPrincipal');

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.hasAttribute('data-bs-toggle')) return;

      const id = link.getAttribute('href').slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });

      // Leva o foco junto, para quem navega por teclado ou leitor de tela
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      history.pushState(null, '', `#${id}`);

      // No celular, fecha o menu depois de escolher uma opção
      if (menu && menu.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  }

  /* ---------- Animação de entrada com IntersectionObserver ---------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    // Atraso opcional por elemento: data-delay="150" (ms)
    items.forEach((el) => {
      if (el.dataset.delay) el.style.setProperty('--reveal-delay', `${el.dataset.delay}ms`);
    });

    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- Botão "voltar ao topo" ---------- */
  function initBackToTop() {
    const button = document.getElementById('backToTop');
    if (!button) return;

    let ticking = false;
    const update = () => {
      button.classList.toggle('is-visible', window.scrollY > 600);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      // Devolve o foco ao início da página
      const brand = document.querySelector('.navbar-brand');
      if (brand) brand.focus({ preventScroll: true });
    });

    update();
  }

  /* ---------- Filtro de tratamentos (tratamentos.html) ---------- */
  function initTreatmentFilter() {
    const buttons = document.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('[data-category]');
    const status = document.getElementById('filtroStatus');
    if (!buttons.length || !cards.length) return;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        let visible = 0;

        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));

        cards.forEach((card) => {
          const show = filter === 'todos' || card.dataset.category === filter;
          card.hidden = !show;
          if (show) {
            visible += 1;
            card.classList.add('is-visible'); // garante que cards ainda não animados apareçam
          }
        });

        if (status) {
          status.textContent = `Exibindo ${visible} ${visible === 1 ? 'tratamento' : 'tratamentos'}.`;
        }
      });
    });
  }

  /* ---------- Modal com detalhes do tratamento (tratamentos.html) ---------- */
  function initTreatmentModal() {
    const modal = document.getElementById('modalTratamento');
    if (!modal) return;

    const fields = {
      titulo: modal.querySelector('#modalTratamentoTitulo'),
      categoria: modal.querySelector('[data-field="categoria"]'),
      imagem: modal.querySelector('[data-field="imagem"]'),
      descricao: modal.querySelector('[data-field="descricao"]'),
      indicacao: modal.querySelector('[data-field="indicacao"]'),
      duracao: modal.querySelector('[data-field="duracao"]'),
      sessoes: modal.querySelector('[data-field="sessoes"]'),
      retorno: modal.querySelector('[data-field="retorno"]'),
      cta: modal.querySelector('[data-field="cta"]')
    };

    // O Bootstrap dispara este evento com o botão que abriu o modal
    modal.addEventListener('show.bs.modal', (event) => {
      const slug = event.relatedTarget && event.relatedTarget.dataset.treatment;
      const data = TRATAMENTOS[slug];
      if (!data) return;

      fields.titulo.textContent = data.titulo;
      fields.categoria.textContent = data.categoria;
      fields.imagem.src = data.imagem;
      fields.imagem.alt = `Imagem ilustrativa do tratamento ${data.titulo}`;
      fields.descricao.textContent = data.descricao;
      fields.indicacao.textContent = data.indicacao;
      fields.duracao.textContent = data.duracao;
      fields.sessoes.textContent = data.sessoes;
      fields.retorno.textContent = data.retorno;
      fields.cta.href = `contato.html?interesse=${encodeURIComponent(slug)}`;
    });
  }

  /* ---------- Formulário de contato (contato.html) ---------- */
  function initContactForm() {
    const form = document.getElementById('formContato');
    if (!form) return;

    const phone = form.querySelector('#telefone');
    const message = form.querySelector('#mensagem');
    const counter = document.getElementById('contadorMensagem');
    const interest = form.querySelector('#interesse');
    const submit = form.querySelector('[type="submit"]');
    const success = document.getElementById('formSucesso');

    // Pré-seleciona o tratamento vindo do modal (?interesse=slug)
    const param = new URLSearchParams(window.location.search).get('interesse');
    if (param && interest && interest.querySelector(`option[value="${CSS.escape(param)}"]`)) {
      interest.value = param;
    }

    // Máscara de telefone: (00) 0000-0000 ou (00) 00000-0000
    const formatPhone = (value) => {
      const d = value.replace(/\D/g, '').slice(0, 11);
      if (d.length <= 2) return d.length ? `(${d}` : '';
      if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    };

    const validatePhone = () => {
      const digits = phone.value.replace(/\D/g, '');
      const ok = digits.length === 10 || (digits.length === 11 && digits[2] === '9');
      phone.setCustomValidity(phone.value && !ok ? 'Telefone inválido' : '');
    };

    phone.addEventListener('input', () => {
      phone.value = formatPhone(phone.value);
      validatePhone();
    });

    // Contador de caracteres da mensagem
    const updateCounter = () => {
      if (counter) counter.textContent = `${message.value.length}/${message.maxLength}`;
    };
    message.addEventListener('input', updateCounter);
    updateCounter();

    // Mantém aria-invalid sincronizado com o estado de cada campo
    const syncAria = () => {
      form.querySelectorAll('input, select, textarea').forEach((field) => {
        if (form.classList.contains('was-validated')) {
          field.setAttribute('aria-invalid', String(!field.checkValidity()));
        }
      });
    };
    form.addEventListener('input', syncAria);
    form.addEventListener('change', syncAria);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      validatePhone();
      success.classList.add('d-none');

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        syncAria();
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Envio simulado: não existe backend neste projeto
      submit.disabled = true;
      submit.querySelector('[data-label]').textContent = 'Enviando...';
      submit.querySelector('.spinner-border').classList.remove('d-none');

      window.setTimeout(() => {
        const nome = form.querySelector('#nome').value.trim().split(' ')[0];
        success.querySelector('[data-field="nome"]').textContent = nome;
        success.classList.remove('d-none');
        success.focus();

        form.reset();
        form.classList.remove('was-validated');
        form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
        updateCounter();

        submit.disabled = false;
        submit.querySelector('[data-label]').textContent = 'Enviar mensagem';
        submit.querySelector('.spinner-border').classList.add('d-none');
      }, 1200);
    });
  }

  /* ---------- Ano atual no rodapé ---------- */
  function initFooterYear() {
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initActiveLink();
    initSmoothScroll();
    initReveal();
    initBackToTop();
    initTreatmentFilter();
    initTreatmentModal();
    initContactForm();
    initFooterYear();
  });
})();
