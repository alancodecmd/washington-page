const wordEl = document.getElementById('rotating-word');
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

if (wordEl && p3El && phraseEl && !reduceMotion) {
  let i = 0;

  setInterval(() => {
    wordEl.classList.add('opacity-0', 'translate-y-2');
    p3El.classList.add('opacity-0', 'translate-y-2');

    setTimeout(() => {
      i = (i + 1) % words.length;
      wordEl.textContent = words[i];
      phraseEl.textContent = phrases[i];

      wordEl.classList.remove('opacity-0', 'translate-y-2');
      p3El.classList.remove('opacity-0', 'translate-y-2');
    }, 500);
  }, 3000);
}
