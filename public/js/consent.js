/* Cookie consent, Google Tag Manager loader and click events
   (Mr. Washington English Academy).

   Nothing personal is ever pushed to dataLayer: only which kind of link was clicked.
   Measurement stays off until the visitor accepts (Consent Mode v2 default denied);
   ad_storage / ad_user_data / ad_personalization stay denied even after accepting. */
(() => {
  const STORAGE_KEY = "mrw-cookie-consent";
  const meta = document.querySelector('meta[name="google-tag-manager"]');
  const GTM_ID = (meta?.getAttribute("content") || "").trim();
  const GTM_READY = /^GTM-[A-Z0-9]+$/i.test(GTM_ID);

  window.dataLayer = window.dataLayer || [];
  /* Consent Mode only recognizes the native `arguments` object. A rest-args
     arrow function pushes a plain Array and GTM silently ignores it. */
  function gtag() {
    window.dataLayer.push(arguments);
  }

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });

  const readChoice = () => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  };
  const saveChoice = (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* private mode or storage blocked: choice applies to this page only */
    }
  };
  const clearMeasurementCookies = () => {
    const names = document.cookie ? document.cookie.split(";") : [];
    names.forEach((entry) => {
      const name = entry.split("=")[0].trim();
      if (!name) return;
      if (!/^_g(a|id|cl_)/.test(name)) return;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${location.hostname}`;
    });
  };

  let gtmLoaded = false;
  let measurementGranted = false;
  const denyMeasurement = () => {
    gtag("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  };
  const loadGtm = () => {
    if (!GTM_READY || gtmLoaded) return;
    gtmLoaded = true;
    measurementGranted = true;
    gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
    document.head.appendChild(script);
  };

  const banner = document.getElementById("cookie-banner");
  const showBanner = () => {
    if (banner) banner.hidden = false;
  };
  const hideBanner = () => {
    if (banner) banner.hidden = true;
  };

  const applyChoice = (choice) => {
    saveChoice(choice);
    hideBanner();
    if (choice === "granted") {
      loadGtm();
    } else {
      measurementGranted = false;
      denyMeasurement();
      clearMeasurementCookies();
      /* GTM cannot be unloaded from an already-loaded page: reload so no more
         hits are sent after withdrawing consent (stored "denied" skips GTM). */
      if (gtmLoaded) window.location.reload();
    }
  };

  const stored = readChoice();
  if (stored === "granted") loadGtm();
  else if (stored !== "denied") showBanner();

  banner?.querySelectorAll("[data-consent]").forEach((button) => {
    button.addEventListener("click", () => applyChoice(button.getAttribute("data-consent")));
  });

  /* Footer "Cookies" button: reopen the choice. */
  document.querySelectorAll("[data-cookie-settings]").forEach((button) => {
    button.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      showBanner();
      banner?.querySelector("[data-consent]")?.focus();
    });
  });

  /* Click events (no personal data): WhatsApp, level test and email links. */
  document.addEventListener("click", (event) => {
    if (!measurementGranted) return;
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    let url;
    try {
      url = new URL(link.getAttribute("href"), location.href);
    } catch {
      return;
    }
    let name = "";
    const host = url.hostname.toLowerCase();
    if (url.protocol === "mailto:") name = "email_click";
    else if (host === "wa.me" || host === "api.whatsapp.com") name = "whatsapp_click";
    else if (url.pathname === "/test-de-nivel" || url.pathname.startsWith("/test-de-nivel/"))
      name = "test_click";
    if (!name) return;
    window.dataLayer.push({ event: name });
  });
})();
