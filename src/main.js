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

    if (dialogImg) {
      dialogImg.src = card.dataset.img || '';
      dialogImg.alt = card.dataset.alt || card.dataset.title || '';
    }
    if (dialogTitle) dialogTitle.textContent = card.dataset.title || '';
    if (dialogDesc) dialogDesc.textContent = card.dataset.desc || '';
    if (dialogCta) {
      serviceDialog.dataset.service = service;
      dialogCta.href = document.getElementById('contact-form')
        ? '#contact'
        : `https://wa.me/5492233026937?text=${encodeURIComponent(`Hola! Me interesa inscribirme en ${service}.`)}`;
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

  if (dialogCta && document.getElementById('contact-form')) {
    dialogCta.addEventListener('click', (event) => {
      const service = serviceDialog.dataset.service;
      if (!service) return;
      event.preventDefault();
      serviceDialog.close();
      preselectService(service);
    });
  }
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

/* Contact: preselect a course coming from the Services dialog. */
function preselectService(service) {
  const interest = document.getElementById('contact-interest');
  const message = document.getElementById('contact-message');
  const form = document.getElementById('contact-form');
  const section = document.getElementById('contact');
  const nameInput = document.getElementById('contact-name');

  if (interest) {
    const option = Array.from(interest.options).find((item) => item.value === service);
    if (option) {
      interest.value = option.value;
      interest.classList.remove('is-preselected');
      void interest.offsetWidth;
      interest.classList.add('is-preselected');
      setTimeout(() => interest.classList.remove('is-preselected'), 2000);
    }
  }

  if (message) {
    const isAutofilled = /^Hola, me interesa inscribirme en /.test(message.value);
    if (!message.value.trim() || isAutofilled) {
      message.value = `Hola, me interesa inscribirme en ${service}.`;
    }
  }

  if (form || section) {
    (form || section).scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  if (nameInput) {
    setTimeout(() => nameInput.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
  }
}

const contactForm = document.getElementById('contact-form');

if (contactForm) {
  const statusEl = document.getElementById('contact-form-status');
  const honeypot = document.getElementById('contact-website');
  const submitBtn = document.getElementById('contact-submit');

  const fields = [
    'contact-name',
    'contact-email',
    'contact-phone',
    'contact-interest',
    'contact-message',
    'contact-consent',
  ]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const getFieldError = (field) => {
    if (field.type === 'checkbox') {
      return field.required && !field.checked ? 'Necesitamos tu consentimiento para contactarte.' : '';
    }

    const value = field.value.trim();

    if (field.required && !value) return 'Este campo es obligatorio.';
    if (field.id === 'contact-email' && value && field.validity.typeMismatch) {
      return 'Ingresá un correo válido.';
    }
    if (field.id === 'contact-phone' && value && !/^[+()\d\s.-]{6,20}$/.test(value)) {
      return 'Ingresá un teléfono válido.';
    }

    return '';
  };

  const applyFieldState = (field, message) => {
    const errorEl = document.getElementById(`${field.id}-error`);

    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = false;
      }
      return;
    }

    field.removeAttribute('aria-invalid');
    if (errorEl) errorEl.hidden = true;
  };

  const showStatus = (text, type = 'success', link) => {
    if (!statusEl) return;

    statusEl.textContent = '';
    statusEl.append(document.createTextNode(text));

    if (link) {
      const anchor = document.createElement('a');
      anchor.href = link.href;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = link.label;
      statusEl.append(document.createTextNode(' '), anchor);
    }

    statusEl.classList.remove('is-success', 'is-error');
    statusEl.classList.add(type === 'error' ? 'is-error' : 'is-success');
    statusEl.hidden = false;
  };

  fields.forEach((field) => {
    const revalidate = () => {
      if (field.getAttribute('aria-invalid') !== 'true') return;
      applyFieldState(field, getFieldError(field));
    };

    field.addEventListener('input', revalidate);
    field.addEventListener('change', revalidate);
  });

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    // Honeypot: bots fill this hidden field, humans never see it.
    if (honeypot && honeypot.value.trim()) return;

    let firstInvalid = null;

    fields.forEach((field) => {
      const message = getFieldError(field);
      applyFieldState(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      showStatus('Revisá los campos marcados para poder enviar tu consulta.', 'error');
      firstInvalid.focus();
      return;
    }

    const value = (id) => (document.getElementById(id)?.value || '').trim();

    const name = value('contact-name');
    const email = value('contact-email');
    const phone = value('contact-phone');
    const interest = value('contact-interest');
    const message = value('contact-message');

    const text = [
      '¡Hola! Quiero consultar por las clases de inglés.',
      `Nombre: ${name}`,
      `Email: ${email}`,
      phone ? `Teléfono: ${phone}` : '',
      interest ? `Interés: ${interest}` : '',
      `Mensaje: ${message}`,
    ]
      .filter(Boolean)
      .join('\n');

    const url = `https://wa.me/5492233026937?text=${encodeURIComponent(text)}`;
    const opened = window.open(url, '_blank');

    if (opened) opened.opener = null;

    showStatus('¡Listo! Se abrió WhatsApp con tu consulta.', 'success', {
      href: url,
      label: 'Si no se abrió, tocá acá.',
    });
  });
}

/* Contact: copy-to-clipboard for the phone and email rows. */
const copyToast = document.getElementById('copy-toast');
let copyToastTimer;

const showCopyToast = (text) => {
  if (!copyToast) return;

  copyToast.textContent = text;
  copyToast.classList.add('is-visible');

  clearTimeout(copyToastTimer);
  copyToastTimer = setTimeout(() => copyToast.classList.remove('is-visible'), 2200);
};

const copyToClipboard = async (value) => {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall back to the legacy approach below.
    }
  }

  const helper = document.createElement('textarea');
  helper.value = value;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.append(helper);
  helper.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }

  helper.remove();
  return copied;
};

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    if (!value) return;

    const copied = await copyToClipboard(value);
    showCopyToast(
      copied
        ? `${button.dataset.copyLabel || 'Dato'} copiado`
        : 'No pudimos copiar. Copialo manualmente.'
    );
  });
});

/* Contact: privacy dialog. */
const privacyDialog = document.getElementById('privacy-dialog');

if (privacyDialog && typeof privacyDialog.showModal === 'function') {
  document.querySelectorAll('[data-open-privacy]').forEach((button) => {
    button.addEventListener('click', () => privacyDialog.showModal());
  });

  ['privacy-dialog-close', 'privacy-dialog-ok'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => privacyDialog.close());
  });

  privacyDialog.addEventListener('click', (event) => {
    if (event.target === privacyDialog) privacyDialog.close();
  });
}

/* Contact: reveal the heading when it scrolls into view. */
const contactHeader = document.getElementById('contact-header');

if (contactHeader) {
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const contactObserver = new IntersectionObserver(
      (entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        contactHeader.classList.add('is-visible');
        observer.disconnect();
      },
      { threshold: 0.2, rootMargin: '0px 0px -10% 0px' }
    );

    contactObserver.observe(contactHeader);
  } else {
    contactHeader.classList.add('is-visible');
  }
}

/* Contact: stagger the form, aside cards and footer as they enter. */
const contactRevealItems = Array.from(document.querySelectorAll('.contact-reveal'));

if (contactRevealItems.length) {
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const contactRevealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );

    contactRevealItems.forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${index * 90}ms`);
      contactRevealObserver.observe(item);
    });
  } else {
    contactRevealItems.forEach((item) => item.classList.add('is-visible'));
  }
}
