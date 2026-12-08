import { messages } from './i18n.js';

console.info(
  '%cMr. Washington English Academy%c v2 ',
  'background:#1e1b4b;color:#fff;font-weight:700;padding:3px 6px;border-radius:6px 0 0 6px',
  'background:#fbbf24;color:#1e1b4b;font-weight:700;padding:3px 6px;border-radius:0 6px 6px 0'
);

const getStoredLocale = () => {
  try {
    return localStorage.getItem('mw-lang');
  } catch {
    return null;
  }
};

const requestedLocale = new URLSearchParams(window.location.search).get('lang');
let locale =
  requestedLocale === 'en' || requestedLocale === 'es'
    ? requestedLocale
    : getStoredLocale() === 'en'
      ? 'en'
      : 'es';

if (requestedLocale === 'en' || requestedLocale === 'es') {
  try {
    localStorage.setItem('mw-lang', requestedLocale);
  } catch {
    // Storage can be unavailable; the query parameter still carries the choice.
  }
}

const wordEl = document.getElementById('rotating-word');
const wordTextEl = document.getElementById('rotating-word-text');
const p3El = document.getElementById('p3');
const phraseEl = document.getElementById('rotating-phrase');

let words = messages[locale].hero.words;
let phrases = messages[locale].hero.phrases;
let heroIndex = 0;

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
  setInterval(() => {
    wordEl.classList.add('opacity-0', 'translate-y-2');
    p3El.classList.add('opacity-0', 'translate-y-2');

    setTimeout(() => {
      heroIndex = (heroIndex + 1) % words.length;
      wordTextEl.textContent = words[heroIndex];
      phraseEl.textContent = phrases[heroIndex];

      wordEl.classList.remove('opacity-0', 'translate-y-2');
      p3El.classList.remove('opacity-0', 'translate-y-2');

      restartUnderline();
    }, 500);
  }, 3000);
}

const cityEls = Array.from(document.querySelectorAll('.rotating-city'));
let cities = messages[locale].cities;
let cityIndex = 0;

if (cityEls.length && !reduceMotion) {
  setInterval(() => {
    cityEls.forEach((element) => element.classList.add('is-changing'));

    setTimeout(() => {
      cityIndex = (cityIndex + 1) % cities.length;
      cityEls.forEach((element) => {
        element.textContent = cities[cityIndex];
        element.classList.remove('is-changing');
      });
    }, 300);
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
    const service = card.dataset.title || card.dataset.service || messages[locale].copy.fallback;

    if (dialogImg) {
      dialogImg.src = card.dataset.img || '';
      dialogImg.alt = card.dataset.alt || card.dataset.title || '';
    }
    if (dialogTitle) dialogTitle.textContent = card.dataset.title || '';
    if (dialogDesc) dialogDesc.textContent = card.dataset.desc || '';
    if (dialogCta) {
      const message = messages[locale].whatsapp.enroll.replace('{service}', service);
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
  const icon = button.querySelector('i');
  const originalIconClass = icon ? icon.className : '';
  let resetTimer;

  button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    if (!value) return;

    const copied = await copyToClipboard(value);
    const label = button.dataset.copyLabel || messages[locale].copy.fallback;
    showCopyToast(
      copied
        ? messages[locale].copy.copied.replace('{label}', label)
        : messages[locale].copy.failed
    );

    if (!icon || !copied) return;

    icon.className = 'fa-solid fa-check text-sm';
    button.classList.add('is-copied');

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      icon.className = originalIconClass;
      button.classList.remove('is-copied');
    }, 1500);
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

/* Contact: stagger the card and footer as they enter. */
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
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' }
    );

    contactRevealItems.forEach((item, index) => {
      const delay = item.tagName === 'FOOTER' ? 0 : index * 80;
      item.style.setProperty('--reveal-delay', `${delay}ms`);
      contactRevealObserver.observe(item);
    });
  } else {
    contactRevealItems.forEach((item) => item.classList.add('is-visible'));
  }
}

/* i18n: swap the page copy and dynamic content between Spanish and English. */
const getMessage = (key) =>
  key.split('.').reduce((value, part) => (value == null ? undefined : value[part]), messages[locale]);

const applyStaticTranslations = () => {
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const value = getMessage(element.dataset.i18n);
    if (typeof value === 'string') element.textContent = value;
  });

  const attributeBindings = [
    ['data-i18n-aria-label', 'aria-label'],
    ['data-i18n-alt', 'alt'],
    ['data-i18n-title', 'title'],
  ];

  attributeBindings.forEach(([dataAttribute, attribute]) => {
    document.querySelectorAll(`[${dataAttribute}]`).forEach((element) => {
      const value = getMessage(element.getAttribute(dataAttribute));
      if (typeof value === 'string') element.setAttribute(attribute, value);
    });
  });
};

const applyServices = () => {
  const items = messages[locale].services.items;

  serviceCards.forEach((card) => {
    const item = items[card.dataset.service];
    if (!item) return;

    const content = card.children[1];
    if (content) {
      if (content.children[0]) content.children[0].textContent = item.title;
      if (content.children[1]) content.children[1].textContent = item.short;

      const more = content.children[2];
      if (more) {
        const textNode = Array.from(more.childNodes).find(
          (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
        );
        if (textNode) textNode.textContent = messages[locale].services.seeMore;
      }
    }

    const image = card.querySelector('img');
    if (image) image.alt = item.alt;

    card.dataset.title = item.title;
    card.dataset.desc = item.desc;
    card.dataset.alt = item.alt;
  });
};

const applyTestimonials = () => {
  const items = messages[locale].testimonials.items;

  allTestimonialCards.forEach((card, index) => {
    const item = items[index % items.length];
    const quote = card.querySelector('.testimonial-quote p');
    const course = card.querySelector('.testimonial-course');

    if (quote) quote.textContent = item.quote;
    if (course) course.textContent = item.course;
  });
};

const applyWhatsApp = () => {
  const whatsappButton = document.querySelector('.whatsapp-button');
  if (!whatsappButton) return;

  const message = messages[locale].whatsapp.general;
  whatsappButton.href = `https://api.whatsapp.com/send?phone=5492233026937&text=${encodeURIComponent(message)}`;
};

const applyLocale = () => {
  words = messages[locale].hero.words;
  phrases = messages[locale].hero.phrases;
  cities = messages[locale].cities;

  document.documentElement.lang = locale;
  document.documentElement.dataset.locale = locale;
  document.title = messages[locale].meta.title;

  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) metaDescription.setAttribute('content', messages[locale].meta.description);

  applyStaticTranslations();
  applyServices();
  applyTestimonials();
  applyWhatsApp();

  if (wordTextEl) wordTextEl.textContent = words[heroIndex];
  if (phraseEl) phraseEl.textContent = phrases[heroIndex];
  cityEls.forEach((element) => {
    element.textContent = cities[cityIndex];
  });

  if (wordTextEl && !reduceMotion) restartUnderline();

  document.querySelectorAll('.lang-btn[data-lang]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === locale));
  });

  copyToast?.classList.remove('is-visible');
};

const persistLocale = (next) => {
  try {
    localStorage.setItem('mw-lang', next);
  } catch {
    // Storage can be unavailable; the query parameter still carries the choice.
  }

  const url = new URL(window.location.href);
  if (next === 'es') {
    url.searchParams.delete('lang');
  } else {
    url.searchParams.set('lang', next);
  }
  window.history.replaceState(null, '', url);
};

const changeLocale = (clicked) => {
  if (clicked !== 'es' && clicked !== 'en') return;

  // Clicking the active language flips to the other one; clicking the inactive
  // language switches to it. Either way, every click changes the language.
  const next = clicked === locale ? (locale === 'es' ? 'en' : 'es') : clicked;

  locale = next;
  applyLocale();
  persistLocale(next);

  document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
};

document.querySelectorAll('.lang-btn[data-lang]').forEach((button) => {
  button.addEventListener('click', () => changeLocale(button.dataset.lang));
});

applyLocale();
