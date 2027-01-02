# AGENTS.md — Website (Mr. Washington English Academy)

Working guide for `website/`. Also read `../AGENTS.md` (hard rules) and `../brand/brief.md`
(single source of truth for identity, offer, voice and palette). If the owner says something
that conflicts with the brief, the owner wins; update the brief.

## Stack & layout

- Static multi-page site built with **Vite + Tailwind CSS v4** (`@tailwindcss/vite`); no
  framework, no backend. Three HTML entry points (see `vite.config.js`):
  - `index.html` — landing page (header/hero, services, testimonials, contact, dialogs,
    icon sprite).
  - `test-de-nivel/index.html` — dedicated `/test-de-nivel/` level-test page (quiz + result).
  - `preguntas-frecuentes/index.html` — dedicated `/preguntas-frecuentes/` FAQ page.
  - Six course landing pages (same internal-page shell, one per service, added 2027-01-01):
    `ingles-para-negocios/`, `ingles-general/`, `conversacion/`, `ingles-para-viajeros/`,
    `ingreso-universitario/`, `preparacion-de-examenes/` — kicker "Curso online", H1 with
    amber underline + emoji, lead from the service card, 4 cards (¿Para quién es?, Qué
    trabajamos, Cómo son las clases, Precios por hora + promos), CTA card with its own course
    headline + `Empezá hoy` pill (WhatsApp prefilled for the course + "Hacer el test de nivel"
    using the `.faq-cta-test` hover style + ¿Dudas? FAQ link), JSON-LD `Course` (AggregateOffer
    ARS 15.000–20.000/h) + `WebPage` + `BreadcrumbList`, plus an "Otros cursos" chip nav linking the
    other 5 course pages. Course pages are content-height (no `flex-1`/`mt-auto`; section
    `pt-14 pb-6 sm:pt-20 sm:pb-8`) so the footer sits right under the chips with no empty gap. The home service dialog shows a "Ver el curso completo" link when the
    card has `data-url`. FAQ Q5 links the six course pages (visible text unchanged, FAQPage
    schema still matches). **2027-01-02 (owner call):** course pages are just the 4 cards →
    CTA card → "Otros cursos" — a per-course FAQ block and a "Frases que vas a practicar" block
    were tried and removed: the cards already say everything, so don't add FAQ/phrase sections
    that repeat them.
  - `404.html` — branded not-found page (added 2027-01-02, Vite input `notFound` → `dist/404.html`,
    served by GitHub Pages for unknown paths): internal-page shell, `meta robots noindex, follow`,
    kicker "Error 404", H1 "Esta página no existe" (amber underline + 🧭), buttons Volver al inicio
    / Hacer el test de nivel / WhatsApp, chips to FAQ + 6 courses, standard internal footer.
    No canonical, no JSON-LD, not in `sitemap.xml`. In `npm run dev` unknown paths serve the
    home page, so preview it at `/404.html` directly.
- `src/main.js` — all interactivity (video facade, rotating copy/city, service dialog,
  testimonial marquee, copy-to-clipboard, privacy dialog, reveal observers, WhatsApp FAB,
  level-test quiz). Shared by all pages; page-specific blocks are null-guarded.
- `src/style.css` — Tailwind import + custom styles (hero backdrop, video facade/expansion,
  marquee, reveal, dialogs, responsive rules, quiz/FAQ styles).
- `public/images/` — all images (`.jpg`, `.webp`, `.avif` variants; logos, service cards,
  hero backgrounds, `video-poster.*`).
- `.github/workflows/deploy.yml` — GitHub Pages build + deploy.

## Commands

```bash
npm ci          # install from lockfile if node_modules is missing
npm run dev     # local dev server
npm run build   # REQUIRED check before committing (outputs dist/, ignored)
npm run preview # preview production build
```

## Git & deploy

- Own git repo: `github.com/alancodecmd/washington-page` (root repo is not git).
- **`v2` is the served branch.** Pushing to `v2` triggers the Pages deploy workflow.
- **`v2-next` is for new work.** Commit and push there, then merge into `v2` and push `v2`.
- `main` is an old default branch and is far behind — do not use it for site changes.
- Commit messages follow the existing style: `feat:`, `style:`, `fix:`, `perf:`, `docs:`.
  Keep commits inside `website/`.

## Site map

- `#promo-banner` — fixed top promo strip (source: brief). **2027-01-01:** rotates
  all five promos (`#promo-rotator`, `.banner-item` stacked in one grid cell so the
  bar height never changes): Nivelación gratis de 45 min 🎁 / 5% OFF en tu primer abono 🏷️ /
  2x1 amigos y familia 👫 / 5% extra por recomendación 🗣️ / 20% OFF para jubilados 🧓 —
  one line on mobile and desktop (the old desktop-only "Escribinos y arrancamos" suffix was
  dropped), 4 s per promo, cross-fade, pauses on hover and when the tab is hidden, first
  promo stays in static HTML, inactive items `aria-hidden="true"` with `aria-live="off"`,
  reduced motion keeps the first promo static.
- `#hero` — blurred background, header/logo/nav, `#hero-card` with rotating headline,
  rotating phrase, `#hero-video` facade, description, CTAs.
- `#services` — six `.service-card` cards; `data-service`, `data-title`, `data-desc`,
  `data-img`, `data-alt` populate `#service-dialog`; CTA opens WhatsApp with a prefilled
  message mentioning the service.
- `/test-de-nivel/` (separate page, `test-de-nivel/index.html`) — "¿Cuál es tu nivel?"
  10-question orientative quiz (static radios, no backend); `src/main.js` scores it
  into a level band and shows `#nivel-result` with a WhatsApp CTA prefilled with the result
  and a cross-link to the FAQ page. **Redesigned 2026-12-29; expanded to 10 questions 2026-12-30:**
  one question at a time (`.quiz-step.is-active` once `.quiz-form.is-enhanced`; no-JS shows all
  10), progress bar “Pregunta X de 10 · %”, auto-advance on answer (`240 ms`), `Anterior`,
  submit only on step 10, result card (lilac→sky gradient, level, “Acertaste X de 10 🎯”, WhatsApp
  CTA, reset). **2026-12-30:** mint accents swapped to lilac (`#D6C6F5`); the quiz stays a compact
  centered column (`max-w-2xl` inside the `max-w-7xl` section; centered header, one question at a
  time); small emoji per question (👋 ☕ 🚌 🎬 🏙️ ✈️ ⏳ 📄 🍿 🎓, aria-hidden) + 🎉 result kicker +
  🎯 score (no ✨ in pill/lead since 2026-12-30). Navigation (2026-12-30): only `← Anterior`
  (ghost); auto-advance on selecting an option and also on clicking the already-selected
  option, so after going back you can re-advance keeping the same answer — no Siguiente
  button. Result card shows the steps illustration with the character
  standing on the band's upper step: `public/images/ilustracion-nivel-{a1a2,a2b1,b1b2,b2c1}.svg`
  (copies of illustrations scenes 29–32: stand on A2/B1/B2/C1; band.img in `main.js` swaps
  `#nivel-result-img`). Bands: ≥8 B2–C1, ≥5 B1–B2, ≥3 A2–B1, else A1–A2. Palette:
  mint `#B8E3D1` badge/number, progress gradient lilac→mint→sky, mint/sky blobs. Linked from
  the hero `Test de nivel` button, the floating test CTA and the FAQ CTA.
- `/preguntas-frecuentes/` (separate page, `preguntas-frecuentes/index.html`) — 8 native
  `<details>` FAQ items (classes, levels, prices, free leveling, courses, group classes,
  promos, how to start) + CTA linking to the level test and contact. **2027-01-01:**
  the whole card is clickable — `main.js` toggles `open` on any click inside `.faq-item`
  (padding and answer included; summary clicks stay native; links/controls inside answers
  and text selection are ignored). The open/close indicator is a chevron SVG arrow
  (`.faq-arrow`) that rotates 180° when open, instead of a plus/×. **Redesigned 2026-12-30
  (v2-next):** mint kicker pill + lead, mint left blob + sky right blob, numbered accordion
  cards (`.faq-num` sticky-bar amber `#FCD34D` badge → deeper `#F6BB39` + navy text when open
  (2026-12-31, owner: don't darken it), `.faq-icon` circle plus
  rotates to × and turns mint when open, open card white with shadow, answer indented 3rem on
  ≥520px), CTA card lilac→sky (`#D6C6F5 → #B7DDF2`, matching the level-test result card —
  owner 2026-12-31: the test is lilac; accents in sticky-bar amber `#FCD34D` (pill/numbers/open
  icon/blob/bottom tint); both CTA buttons start white — "Hacer el test de nivel" (`.faq-cta-test`)
  gets an animated lilac→sky gradient flowing behind the label on hover — plus white WhatsApp
  button); H1 uses the amber underline (`service-underline`) with a ❓ emoji at the
  top-right (`.faq-title-emoji`, graduation cap hidden). Q&A copy unchanged (JSON-LD FAQPage stays in sync) except
  2026-12-31: group classes presented as an always-available modality ("clases 1 a 1 y grupales") in
  Q1, Q6, page lead, meta description, JSON-LD and llms.txt (per brand brief § group classes).
  Linked from the hero `Preguntas` button, the contact aside and the level-test page.
- `#testimonials` — marquee of `.testimonial-card` items duplicated into a second group for
  seamless looping; mobile auto-scroll centers cards; keep copy verbatim from the brief/site
  and never invent testimonials.
- `#contact` — contact cards with copy buttons, rotating city/capital and GMT-3, privacy
  dialog, footer credit, floating WhatsApp button (auto-hidden while contact is visible;
  shares the floating test CTA contact observer so both fade out/in together).
- `#service-dialog`, `#privacy-dialog`, `#copy-toast` — native `<dialog>` modals and toast.

## Key implementation notes

- **Header + hero CTAs (2026-12-29, final):** home header = brand + the 4 social icons
  (LinkedIn, Facebook, Instagram, WhatsApp; smaller on `<sm`). No nav links, no Recursos
  dropdown, no hamburger, no WhatsApp text CTA (owner's call). `#hero-actions` = 4 compact
  outline buttons in a 2x2 grid: `Inscribite` (#contact), `Servicios` (#services),
  `Test de nivel` (/test-de-nivel/), `Preguntas` (/preguntas-frecuentes/); same pill/style
  as the previous buttons with smaller padding (`py-2.5` / `sm:py-3`), `max-width: 380px` CSS
  tweak keeps labels on one line. **2026-12-31 (owner pick "brand-first"):** the 4 buttons are
  now filled sticky-bar yellow `#FCD34D` with navy `#130D3B` text/border `#F6BB39`, hover
  `#F6BB39`; the rotating hero word (`#rotating-word`) is brand navy `#130D3B` instead of
  indigo-950. **2027-01-01:** the periodic `btn-shake` nudge runs on all 4 hero buttons in
  order (`btn-shake` 1 s, `btn-shake-2` 2.5 s, `btn-shake-3` 4 s, `btn-shake-4` 5.5 s delays
  in the 6 s cycle = 1.5 s apart; all disabled under `prefers-reduced-motion`). Indigo-950 stays on the rest of the site for now. Internal pages (`test-de-nivel`, `preguntas-frecuentes`) use
  the landing header shell (2026-12-30): `#hero-header` / `#hero-header-row` + brand (logo `h-12`,
  title `text-base sm:text-lg md:text-xl`; the whole brand is a `<a href="/">` back to the landing),
  right side = `← Volver al inicio` link (`Inicio` on `<sm`) instead of the 4 social icons; no promo
  banner. Content + footer containers use the landing `max-w-7xl` (+ `px-4 sm:px-6` gutters).
  Footer markup = the landing footer (`<footer class="contact-reveal">`: `.contact-meta` Horarios/Ubicación
  rows shown <1024px only + border-t `text-xs` row with © line left and `Desarrollo · Alan Alija`
  credit right; `.page-internal` body class + `@media (min-width:1024px) { .page-internal .contact-meta { display:flex } }`
  keeps the Horarios/Ubicación rows visible on desktop on internal pages (landing keeps them hidden ≥1024px);
  `i-clock`/`i-location` symbols in the sprite; container
  `px-4 pb-3 pt-[clamp(0.75rem,1.5svh,1.5rem)] sm:px-6`). **Both internal pages: light footer on the page gradient
  (owner pick A, 2026-12-30; mirrored to preguntas-frecuentes)** — the page gradient lives on
  `body` (test-de-nivel: `from-amber-100/80 via-white to-violet-50/70`; FAQ: `from-[#fffdf7]
  via-amber-50/70 to-violet-50/70`), section is transparent (keeps blobs/pattern), footer has no
  own background and uses light colors (`text-indigo-950/70` labels/border `border-indigo-950/10`,
  values `text-indigo-950/80`, © `text-indigo-950/60`, credit `text-indigo-950`). `body` is `flex min-h-screen flex-col`
  with `main`/section `flex-1` so the footer is flush at the bottom and the pastel section
  stretches to it.
  Contextual entries: floating `#float-test-cta` pill (Mint fresco `#B8E3D1` background
  + white button with navy text — owner picked 1c, 2026-12-29; fixed bottom-centre desktop /
  above the WhatsApp FAB on mobile, **no layout space**; fades in while `#services` is in view and
  out when `#testimonials` is ~35% visible, IntersectionObserver in `src/main.js`, styles in
  `src/style.css`, `prefers-reduced-motion` safe), FAQ link in the contact aside (lg+) and
  under the contact cards (mobile). The static `#test-cta` band was removed (owner). Floating test pill is lilac `#d6c6f5` since 2026-12-30
  (was mint by owner pick 1c). The floating WhatsApp FAB is updated by the same contact
  observer, so it disappears/reappears together with the test pill at Contacto.
- **Hero video:** `#hero-video-facade` in `index.html` holds `data-video-id` and
  `data-video-title`; the iframe is only created on click (no third-party code on load) and
  uses `youtube-nocookie.com` with `autoplay=1&rel=0&playsinline=1&enablejsapi=1`.
  On desktop (>1024px) playback expands the hero with a View Transition and collapses on
  video end; mobile keeps the layout. `public/images/video-poster.{jpg,webp,avif}` is the
  facade image and should be regenerated from the YouTube `maxresdefault` thumbnail
  (1280×720) whenever the video changes. Update `data-video-id`, title and `aria-label`.
  Current video: `G4EdZgDvpbE` ("Mensaje de Bienvenida").
- **Mobile header (2027-01-01):** on <480px the header uses fixed-px logo (36px) and social
  icons (20px) and a smaller brand font (`#hero-header-row` media block in `style.css`), and the
  brand no longer ellipsizes (`truncate` overridden to wrap) so "Mr. Washington" stays readable
  even with larger system fonts; ≤380px shrinks logo to 32px and icons to 18px.
- **Text selection:** disabled site-wide (`body, dialog { user-select: none }`), including
  service cards and dialogs; `.service-card` repeats it explicitly. Inputs/textarea and
  contact values stay selectable so phone/email can be copied by hand.
- **WhatsApp:** all CTAs use `https://wa.me/5492233026937?text=...` with URL-encoded
  Rioplatense Spanish messages (header/contact links prefilled "Hola! Quiero información
  sobre las clases de inglés." on `v2-next` 2026-12-25). Phone/email/address live in the brief — don't edit from
  memory.
- **Animations:** respect `prefers-reduced-motion` (guards are in `main.js` and CSS).
  Reveal animations use IntersectionObserver adding `.is-visible`; services also run a
  timed nudge loop that pauses on hover/focus/tap.
- **Images:** provide matching `.jpg`/`.webp`/`.avif` at the declared width/height and keep
  `width`/`height` attributes to avoid layout shift. AVIF can be encoded with `ffmpeg`
  (`libaom-av1 -still-picture 1`) since ImageMagick lacks AVIF support locally. Update
  provenance in `../brand/sources.md` when adding/changing brand assets.
- **Copy:** Spanish (Argentina), voseo, prices in ARS. Never invent prices, promos,
  teachers, credentials, testimonials, student counts or results. Keep docs/AGENTS.md in
  sync when site structure, workflow or embedded media changes.
- **SEO/GEO metadata (2026-12-29):** every page has its own `<title>`, meta description,
  canonical, Open Graph/Twitter tags (`public/images/og-image.jpg` 1200×630, generated from
  the emblem + brand palette) and `theme-color`. JSON-LD (`application/ld+json`):
  `index.html` = `EducationalOrganization` (`#organization`, with `sameAs` socials and the 6
  services in `hasOfferCatalog`) + `WebSite` + `WebPage`; `preguntas-frecuentes/` =
  `FAQPage` (must stay in sync with the visible 8 `<details>` Q&As) + `WebPage` +
  `BreadcrumbList`; `test-de-nivel/` = `WebPage` + `BreadcrumbList`; each course page =
  `Course` + `WebPage` + `BreadcrumbList`. `public/robots.txt`, `public/sitemap.xml` (9 URLs: home, FAQ, test, 6 courses) and
  `public/llms.txt` (factual summary for AI agents) are copied to the site root on build. Update `lastmod` in `sitemap.xml` when pages change; add new pages to `sitemap.xml`, `llms.txt`, `vite.config.js` and the home dialog `data-url`.
- **Publishing:** never auto-publish; the owner approves and pushes/merges.
- **Analytics & cookies (2027-01-02):** GA4 property `G-L0TXVHSMN8` (stream
  mrwashingtonenglish.com.ar) + GTM container `GTM-NTLRNCHS` (Google account
  mrwashingtonenglish@gmail.com): `GA4 - Base` tag (all pages) and GA4 event tags
  `whatsapp_click`, `test_click`, `email_click` (custom events). Every page carries
  `<meta name="google-tag-manager" content="GTM-NTLRNCHS" />` + `<script src="/js/consent.js"
  defer></script>` in `<head>` and the `#cookie-banner` block before `</body>`. `public/js/consent.js`
  sets Consent Mode v2 (all denied by default; on accept `analytics_storage: granted`, ads stay
  denied), loads GTM only after accept, reloads on withdraw, and pushes the click events
  (`whatsapp_click` / `test_click` / `email_click` — no personal data). Footer has a "Cookies"
  button (`[data-cookie-settings]`) to reopen the banner; `index.html` privacy dialog mentions
  analytics. Style: `.cookie-banner*` / `.cookie-settings-btn` in `src/style.css`.
