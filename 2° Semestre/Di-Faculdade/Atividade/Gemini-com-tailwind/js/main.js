// Aurora Estética - Interactive Features

document.addEventListener('DOMContentLoaded', function () {
  
  // 1. Sticky Navbar on Scroll
  const navbar = document.querySelector('.navbar-custom');
  if (navbar) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // 2. Active Link Highlight
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('tw-font-bold', 'tw-text-rose-500');
    }
  });

  // 3. Back to Top Button
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    });

    backToTopBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 4. Reveal Animations via IntersectionObserver
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealElements.forEach(el => observer.observe(el));
  } else {
    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
      el.classList.add('is-visible');
    });
  }

  // 5. Treatment Protocol Filtering (Index Page)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const treatmentCards = document.querySelectorAll('.treatment-card');

  if (filterBtns.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        // Toggle Active Class
        filterBtns.forEach(b => {
          b.classList.remove('tw-bg-rose-500', 'tw-text-white');
          b.classList.add('tw-bg-slate-200', 'tw-text-slate-700');
        });
        this.classList.remove('tw-bg-slate-200', 'tw-text-slate-700');
        this.classList.add('tw-bg-rose-500', 'tw-text-white');

        const filterValue = this.getAttribute('data-filter');

        treatmentCards.forEach(card => {
          if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
            card.style.display = 'block';
            card.classList.add('animate__fadeIn');
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 6. Bootstrap Form Validation & Feedback Simulation
  const forms = document.querySelectorAll('.needs-validation');
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      event.stopPropagation();

      if (form.checkValidity()) {
        // Find success alert container or create one
        let alertContainer = form.querySelector('.form-alert-container');
        if (!alertContainer) {
          alertContainer = document.createElement('div');
          alertContainer.className = 'form-alert-container tw-mt-4';
          form.appendChild(alertContainer);
        }

        alertContainer.innerHTML = `
          <div class="alert alert-success alert-dismissible fade show tw-shadow-md" role="alert">
            <i class="fa-solid fa-circle-check me-2"></i>
            <strong>Sucesso!</strong> Sua mensagem foi enviada. Nossa equipe entrará em contato em até 2 horas.
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
          </div>
        `;

        form.reset();
        form.classList.remove('was-validated');
      } else {
        form.classList.add('was-validated');
      }
    }, false);
  });

  // 7. Auto Pre-fill Modal Service Field
  const bookingModal = document.getElementById('agendamentoModal');
  if (bookingModal) {
    bookingModal.addEventListener('show.bs.modal', function (event) {
      const button = event.relatedTarget;
      if (button && button.getAttribute('data-service')) {
        const serviceName = button.getAttribute('data-service');
        const serviceInput = bookingModal.querySelector('#modalServiceSelect');
        if (serviceInput) {
          serviceInput.value = serviceName;
        }
      }
    });
  }

});