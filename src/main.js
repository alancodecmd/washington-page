console.info(
  '%cMr. Washington English Academy%c v2 ',
  'background:#1e1b4b;color:#fff;font-weight:700;padding:3px 6px;border-radius:6px 0 0 6px',
  'background:#fbbf24;color:#1e1b4b;font-weight:700;padding:3px 6px;border-radius:0 6px 6px 0'
);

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

/* Hero video: show a local poster first, create the YouTube player only when
   the visitor asks for it. Keeps the initial page free of third-party code. */
const videoFacade = document.getElementById('hero-video-facade');
const desktopVideoExpand = window.matchMedia('(min-width: 1025px)');

let youtubeApiPromise;

const loadYouTubeIframeApi = () => {
  if (window.YT && typeof window.YT.Player === 'function') return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') previousReady();
      resolve(window.YT);
    };

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => reject(new Error('YouTube IFrame API failed to load'));
    document.head.append(script);
  });

  return youtubeApiPromise;
};

const createVideoIframe = (facade) => {
  const iframe = document.createElement('iframe');
  const origin = encodeURIComponent(window.location.origin);
  iframe.className = 'hero-video__iframe';
  iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(facade.dataset.videoId)}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${origin}`;
  iframe.title = facade.dataset.videoTitle || 'YouTube video player';
  iframe.allow =
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.allowFullscreen = true;
  return iframe;
};

if (videoFacade) {
  const hero = document.getElementById('hero');
  const heroVideo = document.getElementById('hero-video');
  const root = document.documentElement;
  const videoState = { iframe: null, player: null, started: false, collapsing: false };

  const applyCollapsed = () => {
    hero.classList.remove('is-video-expanded');
    heroVideo.classList.remove('is-loading');

    const player = videoState.player;
    videoState.player = null;
    if (player && typeof player.destroy === 'function') {
      try {
        player.destroy();
      } catch {
        // The iframe can already be gone if navigation interrupted playback.
      }
    }

    if (videoState.iframe) {
      videoState.iframe.remove();
      videoState.iframe = null;
    }

    videoFacade.hidden = false;
    videoFacade.tabIndex = 0;
    videoState.started = false;
  };

  const collapseVideo = () => {
    if (!videoState.started || videoState.collapsing) return;
    videoState.collapsing = true;

    // No animated collapse where there was no animated expansion, or when
    // the visitor prefers reduced motion.
    if (
      !desktopVideoExpand.matches ||
      typeof document.startViewTransition !== 'function' ||
      reduceMotion
    ) {
      applyCollapsed();
      videoState.collapsing = false;
      videoFacade.focus({ preventScroll: true });
      return;
    }

    root.classList.add('hero-vt-active');
    const transition = document.startViewTransition(applyCollapsed);

    const finishCollapse = () => {
      root.classList.remove('hero-vt-active');
      videoState.collapsing = false;
      videoFacade.focus({ preventScroll: true });
    };

    transition.finished.then(finishCollapse, finishCollapse);
  };

  // The GIF-style poster and manual iframe stay under our control; the
  // official IFrame API is only loaded after Play and attached to that same
  // iframe to observe its state. State 0 is ENDED.
  const attachYouTubePlayer = (iframe) => {
    loadYouTubeIframeApi()
      .then((YT) => {
        if (videoState.iframe !== iframe) return;

        videoState.player = new YT.Player(iframe, {
          events: {
            onStateChange: (event) => {
              if (event.data === 0) collapseVideo();
            },
          },
        });
      })
      .catch(() => {
        // Playback still works if the API script is blocked; only the
        // automatic return-to-poster on end is skipped.
      });
  };

  videoFacade.addEventListener('click', () => {
    if (videoState.started || videoState.collapsing) return;
    const videoId = videoFacade.dataset.videoId;
    if (!videoId || !hero || !heroVideo) return;
    videoState.started = true;

    // The poster facade stays underneath the loading iframe on every size;
    // it becomes the visual again when the video ends.
    heroVideo.classList.add('is-loading');
    const iframe = createVideoIframe(videoFacade);
    videoState.iframe = iframe;
    videoFacade.tabIndex = -1;

    iframe.addEventListener(
      'load',
      () => {
        if (videoState.iframe !== iframe) return;
        iframe.classList.add('is-ready');
        videoFacade.hidden = true;
      },
      { once: true }
    );

    const appendPlayer = () => {
      heroVideo.append(iframe);
      attachYouTubePlayer(iframe);
    };

    const applyExpanded = () => {
      hero.classList.add('is-video-expanded');
      appendPlayer();
    };

    // 1024px and below: keep the layout untouched; the player fills the
    // existing slot. On end it simply swaps back to the poster in place.
    if (!desktopVideoExpand.matches) {
      appendPlayer();
      iframe.focus({ preventScroll: true });
      return;
    }

    // Wider than 1024px: morph the frame, card, and actions with a View
    // Transition. The poster underlay gives the new snapshot something to
    // show while YouTube loads.
    if (typeof document.startViewTransition !== 'function' || reduceMotion) {
      applyExpanded();
      iframe.focus({ preventScroll: true });
      return;
    }

    root.classList.add('hero-vt-active');
    const transition = document.startViewTransition(applyExpanded);

    const finishExpansion = () => {
      root.classList.remove('hero-vt-active');
      iframe.focus({ preventScroll: true });
    };

    transition.finished.then(finishExpansion, finishExpansion);
  });
}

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
    if (document.hidden) return;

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

const cityEls = Array.from(document.querySelectorAll('.rotating-city'));
const cities = [
  'Buenos Aires',
  'Washington D. C.',
  'Ottawa',
  'Ciudad de México',
  'Brasilia',
  'Madrid',
  'Londres',
  'París',
  'Roma',
  'Berlín',
  'El Cairo',
  'Nueva Delhi',
  'Tokio',
  'Canberra',
];
let cityIndex = 0;

if (cityEls.length && !reduceMotion) {
  setInterval(() => {
    if (document.hidden) return;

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

/* Services: periodically replay the hover treatment card by card. */
const servicesGrid = document.querySelector('#services .grid');

if (serviceCards.length && servicesGrid && !reduceMotion && 'IntersectionObserver' in window) {
  const NUDGE_PAUSE = 3500;
  const NUDGE_STEP = 165;
  let activeCard = null;
  let cycleTimer = null;
  let stepTimer = null;
  let inView = false;
  let interacting = false;

  const canRun = () =>
    inView &&
    !interacting &&
    !document.hidden &&
    !servicesGrid.matches(':hover') &&
    !servicesGrid.contains(document.activeElement);

  const clearNudging = () => {
    if (!activeCard) return;
    activeCard.classList.remove('is-nudging');
    activeCard = null;
  };

  const stopNudgeLoop = () => {
    clearTimeout(cycleTimer);
    clearTimeout(stepTimer);
    cycleTimer = null;
    stepTimer = null;
    clearNudging();
  };

  const scheduleNudgeStart = () => {
    clearTimeout(cycleTimer);
    cycleTimer = setTimeout(() => {
      cycleTimer = null;
      if (!canRun()) return;
      runNudgeCycle(0);
    }, NUDGE_PAUSE);
  };

  const runNudgeCycle = (index = 0) => {
    if (!canRun()) {
      stopNudgeLoop();
      return;
    }

    clearNudging();
    activeCard = serviceCards[index];
    activeCard.classList.add('is-nudging');

    clearTimeout(stepTimer);
    stepTimer = setTimeout(() => {
      stepTimer = null;
      if (index + 1 < serviceCards.length) {
        runNudgeCycle(index + 1);
      } else {
        clearNudging();
        if (!canRun()) return;
        scheduleNudgeStart();
      }
    }, NUDGE_STEP);
  };

  const startNudgeLoop = () => {
    if (!canRun() || cycleTimer || stepTimer) return;
    runNudgeCycle(0);
  };

  const servicesObserver = new IntersectionObserver(
    (entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      if (inView) startNudgeLoop();
      else stopNudgeLoop();
    },
    { threshold: 0.15 }
  );
  servicesObserver.observe(servicesGrid);

  servicesGrid.addEventListener('pointerenter', () => {
    interacting = true;
    stopNudgeLoop();
  });
  servicesGrid.addEventListener('pointerleave', () => {
    if (servicesGrid.contains(document.activeElement)) return;
    interacting = false;
    scheduleNudgeStart();
  });
  servicesGrid.addEventListener('focusin', () => {
    interacting = true;
    stopNudgeLoop();
  });
  servicesGrid.addEventListener('focusout', (event) => {
    if (servicesGrid.contains(event.relatedTarget)) return;
    if (servicesGrid.matches(':hover')) return;
    interacting = false;
    scheduleNudgeStart();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopNudgeLoop();
    } else {
      startNudgeLoop();
    }
  });
}

const serviceDialog = document.getElementById('service-dialog');

if (serviceDialog && typeof serviceDialog.showModal === 'function') {
  const dialogImg = document.getElementById('service-dialog-img');
  const dialogTitle = document.getElementById('service-dialog-title');
  const dialogDesc = document.getElementById('service-dialog-desc');
  const dialogCta = document.getElementById('service-dialog-cta');
  const dialogLink = document.getElementById('service-dialog-link');
  const dialogCancel = document.getElementById('service-dialog-cancel');

  let serviceImageRequest = 0;

  const showDialogImage = (card) => {
    if (!dialogImg) return;

    const requestId = ++serviceImageRequest;
    const thumbnailImg = card.querySelector('.service-picture img');
    const imageSrc = thumbnailImg?.currentSrc || card.dataset.img || '/images/ingles-general.webp';

    // Hide immediately so the previous service's image never flashes while the
    // next one (reusing the already-loaded card image when possible) decodes.
    dialogImg.classList.add('is-loading');
    dialogImg.alt = card.dataset.alt || card.dataset.title || '';
    dialogImg.src = imageSrc;

    const reveal = () => {
      if (requestId !== serviceImageRequest) return;
      dialogImg.classList.remove('is-loading');
    };

    if (typeof dialogImg.decode === 'function') {
      dialogImg.decode().then(reveal, reveal);
      return;
    }

    if (dialogImg.complete) {
      reveal();
      return;
    }

    dialogImg.addEventListener('load', reveal, { once: true });
    dialogImg.addEventListener('error', reveal, { once: true });
  };

  const openService = (card) => {
    const service = card.dataset.service || card.dataset.title || 'este servicio';

    showDialogImage(card);
    if (dialogTitle) dialogTitle.textContent = card.dataset.title || '';
    if (dialogDesc) dialogDesc.textContent = card.dataset.desc || '';
    if (dialogCta) {
      dialogCta.href = `https://wa.me/5492233026937?text=${encodeURIComponent(`Hola! Me interesa inscribirme en ${service}.`)}`;
    }
    if (dialogLink) {
      const url = card.dataset.url;
      if (url) {
        dialogLink.href = url;
        dialogLink.classList.remove('hidden');
        dialogLink.classList.add('inline-flex');
      } else {
        dialogLink.classList.add('hidden');
        dialogLink.classList.remove('inline-flex');
      }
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
  let resetTimer;

  button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    if (!value) return;

    const copied = await copyToClipboard(value);
    showCopyToast(
      copied
        ? `${button.dataset.copyLabel || 'Dato'} copiado`
        : 'No pudimos copiar. Copialo manualmente.'
    );

    if (!copied) return;

    button.classList.add('is-copied');

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => button.classList.remove('is-copied'), 1500);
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
    const revealContactItem = (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    };

    const contactRevealObserver = new IntersectionObserver(revealContactItem, {
      threshold: 0.1,
      rootMargin: '0px 0px -5% 0px',
    });

    /* The footer sits flush with the end of the page, so it skips the inset
       margin that would otherwise leave it hidden when the page opens at the bottom. */
    const footerObserver = new IntersectionObserver(revealContactItem, { threshold: 0.1 });

    contactRevealItems.forEach((item, index) => {
      const isFooter = item.tagName === 'FOOTER';
      item.style.setProperty('--reveal-delay', `${isFooter ? 0 : index * 80}ms`);
      (isFooter ? footerObserver : contactRevealObserver).observe(item);
    });
  } else {
    contactRevealItems.forEach((item) => item.classList.add('is-visible'));
  }
}

/* Contact: the floating WhatsApp button steps aside while the section that
   already offers WhatsApp is on screen. It is driven by the same observer as
   the floating test CTA (see below) so both disappear/appear together. */
const whatsappButton = document.querySelector('.whatsapp-button');

/* Test de nivel (v2-next): 10-question orientative quiz -> WhatsApp CTA.
   Enhanced: one question at a time with progress; no-JS shows all questions. */
const nivelForm = document.getElementById('nivel-form');

if (nivelForm) {
  const nivelAnswers = {
    'nivel-q1': 'am',
    'nivel-q2': 'Do',
    'nivel-q3': 'goes',
    'nivel-q4': 'went',
    'nivel-q5': 'bigger',
    'nivel-q6': 'have',
    'nivel-q7': 'had',
    'nivel-q8': 'was written',
    'nivel-q9': 'had',
    'nivel-q10': 'will have finished',
  };
  const nivelResult = document.getElementById('nivel-result');
  const nivelResultLevel = document.getElementById('nivel-result-level');
  const nivelResultScore = document.getElementById('nivel-result-score');
  const nivelWa = document.getElementById('nivel-wa');
  const nivelReset = document.getElementById('nivel-reset');
  const nivelSteps = Array.from(nivelForm.querySelectorAll('.quiz-step'));
  const nivelPrev = document.getElementById('nivel-prev');
  const nivelSubmit = document.getElementById('nivel-submit');
  const nivelProgressText = nivelForm.querySelector('[data-quiz-progress-text]');
  const nivelProgressPercent = nivelForm.querySelector('[data-quiz-percent]');
  const nivelProgressBar = nivelForm.querySelector('[data-quiz-progress-bar]');
  const nivelBands = [
    { min: 8, label: 'B2–C1', img: '/images/ilustracion-nivel-b2c1.svg' },
    { min: 5, label: 'B1–B2', img: '/images/ilustracion-nivel-b1b2.svg' },
    { min: 3, label: 'A2–B1', img: '/images/ilustracion-nivel-a2b1.svg' },
    { min: 0, label: 'A1–A2', img: '/images/ilustracion-nivel-a1a2.svg' },
  ];
  let nivelCurrent = 0;
  let nivelAdvanceTimer = 0;

  if (nivelSteps.length) nivelForm.classList.add('is-enhanced');

  const renderNivelStep = (focusAnswer = false) => {
    if (!nivelSteps.length) return;
    nivelSteps.forEach((step, index) => {
      step.classList.toggle('is-active', index === nivelCurrent);
    });
    const total = nivelSteps.length;
    const pct = Math.round(((nivelCurrent + 1) / total) * 100);
    if (nivelProgressText) nivelProgressText.textContent = 'Pregunta ' + (nivelCurrent + 1) + ' de ' + total;
    if (nivelProgressPercent) nivelProgressPercent.textContent = pct + '%';
    if (nivelProgressBar) nivelProgressBar.style.width = pct + '%';
    if (nivelPrev) nivelPrev.hidden = nivelCurrent === 0;
    if (nivelSubmit) nivelSubmit.hidden = nivelCurrent !== total - 1;
    if (focusAnswer) {
      const answer =
        nivelSteps[nivelCurrent].querySelector('input:checked') ||
        nivelSteps[nivelCurrent].querySelector('input');
      answer?.focus({ preventScroll: true });
    }
  };

  const goToNivelStep = (index, focusAnswer = false) => {
    if (!nivelSteps.length) return;
    nivelCurrent = Math.max(0, Math.min(index, nivelSteps.length - 1));
    renderNivelStep(focusAnswer);
  };

  if (nivelSteps.length) {
    renderNivelStep();
    const nivelStepInput = (event) => {
      const el = event.target;
      if (!(el instanceof Element)) return null;
      if (el instanceof HTMLInputElement && el.type === 'radio') return el;
      const label = el.closest('label');
      return label ? label.querySelector('input[type="radio"]') : null;
    };
    const scheduleNivelAdvance = (input) => {
      if (!input) return;
      const step = input.closest('.quiz-step');
      const index = nivelSteps.indexOf(step);
      if (index < 0 || index >= nivelSteps.length - 1) return;
      window.clearTimeout(nivelAdvanceTimer);
      nivelAdvanceTimer = window.setTimeout(() => {
        if (nivelSteps[nivelCurrent] !== step) return;
        if (!input.checked) return;
        goToNivelStep(index + 1, true);
      }, reduceMotion ? 0 : 240);
    };
    nivelForm.addEventListener('change', (event) => {
      const input = nivelStepInput(event);
      if (input && input.checked) scheduleNivelAdvance(input);
    });
    // Clicking the already-selected option also advances (e.g. after going back with Anterior).
    nivelForm.addEventListener('click', (event) => {
      const input = nivelStepInput(event);
      if (input) scheduleNivelAdvance(input);
    });
    nivelPrev?.addEventListener('click', () => {
      window.clearTimeout(nivelAdvanceTimer);
      goToNivelStep(nivelCurrent - 1, true);
    });
    // The browser's native "required" bubble uses the browser UI language (often English).
    // Override it with our own Rioplatense Spanish message.
    const nivelRequiredMessage = 'Elegí una opción para ver tu resultado.';
    nivelForm.addEventListener('invalid', (event) => {
      const el = event.target;
      if (el instanceof HTMLInputElement && el.type === 'radio') {
        el.setCustomValidity(nivelRequiredMessage);
      }
    }, true);
    const clearNivelValidity = (target) => {
      const step = target instanceof Element ? target.closest('.quiz-step') : null;
      step?.querySelectorAll('input[type="radio"]').forEach((radio) => radio.setCustomValidity(''));
    };
    nivelForm.addEventListener('change', (event) => clearNivelValidity(event.target));
    nivelForm.addEventListener('click', (event) => clearNivelValidity(event.target));
  }

  nivelForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(nivelForm);
    const correct = Object.entries(nivelAnswers).filter(([name, answer]) => data.get(name) === answer).length;
    const band = nivelBands.find((item) => correct >= item.min);
    if (!band) return;

    if (nivelResultLevel) nivelResultLevel.textContent = band.label;
    const nivelResultImg = document.getElementById('nivel-result-img');
    if (nivelResult) nivelResult.classList.remove('is-celebrating');
    if (nivelResultImg && band.img) {
      nivelResultImg.onload = () => nivelResult?.classList.add('is-celebrating');
      nivelResultImg.src = band.img + '?r=' + Date.now();
    }
    if (nivelResultScore) nivelResultScore.textContent = 'Acertaste ' + correct + ' de ' + nivelSteps.length + ' respuestas. 🎯';
    if (nivelWa) {
      const message = 'Hola! Hice el test de nivel y me dio ' + band.label + '. Quiero coordinar la nivelación gratis.';
      nivelWa.href = 'https://wa.me/5492233026937?text=' + encodeURIComponent(message);
    }
    nivelForm.classList.add('hidden');
    if (nivelResult) {
      nivelResult.classList.remove('hidden');
      nivelResult.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }
  });

  if (nivelReset) {
    nivelReset.addEventListener('click', () => {
      window.clearTimeout(nivelAdvanceTimer);
      nivelForm.reset();
      nivelForm.querySelectorAll('input[type="radio"]').forEach((radio) => radio.setCustomValidity(''));
      nivelForm.classList.remove('hidden');
      if (nivelResult) {
        nivelResult.classList.add('hidden');
        nivelResult.classList.remove('is-celebrating');
      }
      goToNivelStep(0, false);
      nivelForm.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }
}

/* Floating test CTA: fades in while Servicios is in view, stays through Testimonios,
   and fades out once Contacto comes into view. */
const floatTestCta = document.getElementById('float-test-cta');
const floatServicesEl = document.getElementById('services');
const floatTestimonialsEl = document.getElementById('testimonials');
const floatContactEl = document.getElementById('contact');

if (floatTestCta && floatServicesEl && floatTestimonialsEl && floatContactEl && 'IntersectionObserver' in window) {
  const floatTestLink = floatTestCta.querySelector('a');
  let floatServicesInView = false;
  let floatTestimonialsInView = false;
  let floatContactInView = false;

  const setWhatsappHidden = (hidden) => {
    if (!whatsappButton) return;
    whatsappButton.classList.toggle('is-hidden', hidden);
    whatsappButton.tabIndex = hidden ? -1 : 0;
    whatsappButton.setAttribute('aria-hidden', String(hidden));
  };

  const updateFloatTestCta = () => {
    const show = (floatServicesInView || floatTestimonialsInView) && !floatContactInView;
    floatTestCta.classList.toggle('is-visible', show);
    floatTestCta.setAttribute('aria-hidden', String(!show));
    if (floatTestLink) floatTestLink.tabIndex = show ? 0 : -1;
    setWhatsappHidden(floatContactInView);
  };

  const servicesFloatObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        floatServicesInView = entry.isIntersecting;
        updateFloatTestCta();
      });
    },
    { threshold: 0.25 }
  );

  const testimonialsFloatObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        floatTestimonialsInView = entry.isIntersecting;
        updateFloatTestCta();
      });
    },
    { threshold: 0.1 }
  );

  const contactFloatObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        floatContactInView = entry.isIntersecting;
        updateFloatTestCta();
      });
    },
    { threshold: 0.35 }
  );

  servicesFloatObserver.observe(floatServicesEl);
  testimonialsFloatObserver.observe(floatTestimonialsEl);
  contactFloatObserver.observe(floatContactEl);
}

/* FAQ cards: clicking anywhere on the card toggles the answer (not only the
   summary row). Links/controls inside answers keep working and text selection
   doesn't collapse the card. Summary clicks are left to the native toggle. */
document.querySelectorAll('.faq-item').forEach((item) => {
  item.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('summary')) return;
    if (target.closest('a, button, input, textarea, select, label')) return;
    if (window.getSelection?.().toString()) return;
    item.open = !item.open;
  });
});

/* Promo banner: rotate the five promotions (content from brand/brief.md).
   Items live stacked in the HTML; only the active one is visible. Pauses on
   hover and when the tab is hidden; reduced motion keeps the first promo. */
const promoRotator = document.getElementById('promo-rotator');
if (promoRotator) {
  const promoItems = Array.from(promoRotator.querySelectorAll('.banner-item'));
  if (promoItems.length > 1 && !reduceMotion) {
    let promoIndex = 0;
    let promoPaused = false;
    promoRotator.addEventListener('mouseenter', () => { promoPaused = true; });
    promoRotator.addEventListener('mouseleave', () => { promoPaused = false; });
    window.setInterval(() => {
      if (promoPaused || document.hidden) return;
      promoItems[promoIndex].classList.remove('is-active');
      promoItems[promoIndex].setAttribute('aria-hidden', 'true');
      promoIndex = (promoIndex + 1) % promoItems.length;
      promoItems[promoIndex].classList.add('is-active');
      promoItems[promoIndex].removeAttribute('aria-hidden');
    }, 4000);
  }
}
