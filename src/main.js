const wordEl = document.getElementById('rotating-word');
const wordTextEl = document.getElementById('rotating-word-text');
const p3El = document.getElementById('p3');
const phraseEl = document.getElementById('rotating-phrase');

const words = [
  'profesional y personal',
  'académica y laboral',
  'social y viajera',
  'cotidiana y digital',
];

const phrases = [
  'Creemos en la claridad, la responsabilidad y el compromiso mutuo.',
  'Apostamos por la práctica constante, la paciencia y el progreso real.',
  'Valoramos el trato cercano, la escucha activa y el aprendizaje a tu ritmo.',
  'Fomentamos la confianza al hablar, la curiosidad y la comunicación sin miedo.',
];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const restartUnderline = () => {
  if (!wordTextEl) return;
  wordTextEl.classList.remove('is-drawing');
  void wordTextEl.offsetWidth;
  wordTextEl.classList.add('is-drawing');
};

if (wordTextEl && !reduceMotion) {
  restartUnderline();
}

if (wordEl && wordTextEl && p3El && phraseEl && !reduceMotion) {
  let i = 0;

  setInterval(() => {
    wordEl.classList.add('opacity-0', 'translate-y-2');
    p3El.classList.add('opacity-0', 'translate-y-2');

    setTimeout(() => {
      i = (i + 1) % words.length;
      wordTextEl.textContent = words[i];
      phraseEl.textContent = phrases[i];

      wordEl.classList.remove('opacity-0', 'translate-y-2');
      p3El.classList.remove('opacity-0', 'translate-y-2');

      restartUnderline();
    }, 500);
  }, 3000);
}

const serviceCards = Array.from(document.querySelectorAll('.service-card'));
const serviceHeader = document.getElementById('services-header');

if (serviceCards.length) {
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );

    serviceCards.forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${index * 80}ms`);
      observer.observe(card);
    });

    if (serviceHeader) observer.observe(serviceHeader);
  } else {
    serviceCards.forEach((card) => card.classList.add('is-visible'));
    if (serviceHeader) serviceHeader.classList.add('is-visible');
  }
}

const serviceDialog = document.getElementById('service-dialog');

if (serviceDialog && typeof serviceDialog.showModal === 'function') {
  const dialogImg = document.getElementById('service-dialog-img');
  const dialogTitle = document.getElementById('service-dialog-title');
  const dialogDesc = document.getElementById('service-dialog-desc');
  const dialogCta = document.getElementById('service-dialog-cta');
  const dialogCancel = document.getElementById('service-dialog-cancel');

  const openService = (card) => {
    const service = card.dataset.service || card.dataset.title || 'este servicio';
    const message = `Hola! Me interesa inscribirme en ${service}.`;

    if (dialogImg) {
      dialogImg.src = card.dataset.img || '';
      dialogImg.alt = card.dataset.alt || card.dataset.title || '';
    }
    if (dialogTitle) dialogTitle.textContent = card.dataset.title || '';
    if (dialogDesc) dialogDesc.textContent = card.dataset.desc || '';
    if (dialogCta) {
      dialogCta.href = `https://wa.me/5492233026937?text=${encodeURIComponent(message)}`;
    }

    serviceDialog.showModal();
  };

  serviceCards.forEach((card) => {
    card.addEventListener('click', () => openService(card));
  });

  const closeService = () => serviceDialog.close();

  if (dialogCancel) dialogCancel.addEventListener('click', closeService);

  serviceDialog.addEventListener('click', (event) => {
    if (event.target === serviceDialog) closeService();
  });
}

const testimonialsSection = document.getElementById('testimonials');
const testimonialsMarquee = testimonialsSection?.querySelector('.testimonials-marquee');
const testimonialsGroup = testimonialsSection?.querySelector('.testimonials-group');

const testimonialsHeader = document.getElementById('testimonials-header');
const allTestimonialCards = Array.from(document.querySelectorAll('.testimonial-card'));
const testimonialOriginals = testimonialsGroup?.children.length || 10;

const revealTestimonials = () => {
  if (testimonialsHeader) testimonialsHeader.classList.add('is-visible');

  allTestimonialCards.forEach((card, index) => {
    card.style.setProperty('--reveal-delay', `${(index % testimonialOriginals) * 70}ms`);
    card.classList.add('is-visible');
  });
};

if (testimonialsHeader && allTestimonialCards.length) {
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        revealTestimonials();
        observer.disconnect();
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );
    revealObserver.observe(testimonialsHeader);
  } else {
    revealTestimonials();
  }
}

if (testimonialsMarquee && testimonialsGroup && !reduceMotion) {
  const testimonialCards = Array.from(testimonialsGroup.querySelectorAll('.testimonial-card'));
  const phoneQuery = window.matchMedia('(max-width: 639px)');
  let testimonialIndex = 0;
  let lastInteraction = 0;
  let testimonialsVisible = false;

  const markInteraction = () => {
    lastInteraction = Date.now();
  };

  ['pointerdown', 'touchstart', 'wheel'].forEach((eventName) => {
    testimonialsMarquee.addEventListener(eventName, markInteraction, { passive: true });
  });

  testimonialsMarquee.addEventListener('scrollend', () => {
    const marqueeRect = testimonialsMarquee.getBoundingClientRect();
    const center = marqueeRect.left + testimonialsMarquee.clientWidth / 2;
    let closest = 0;
    let closestDistance = Infinity;

    testimonialCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });

    testimonialIndex = closest;
  });

  if ('IntersectionObserver' in window) {
    const testimonialsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          testimonialsVisible = entry.isIntersecting;
        });
      },
      { threshold: 0.4 }
    );
    testimonialsObserver.observe(testimonialsSection);
  } else {
    testimonialsVisible = true;
  }

  setInterval(() => {
    if (!phoneQuery.matches || !testimonialsVisible || document.hidden) return;
    if (Date.now() - lastInteraction < 6000) return;

    testimonialIndex = (testimonialIndex + 1) % testimonialCards.length;
    const card = testimonialCards[testimonialIndex];
    const marqueeRect = testimonialsMarquee.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const target =
      testimonialsMarquee.scrollLeft +
      (cardRect.left - marqueeRect.left) -
      (testimonialsMarquee.clientWidth - cardRect.width) / 2;

    testimonialsMarquee.scrollTo({ left: target, behavior: 'smooth' });
  }, 5000);
}
