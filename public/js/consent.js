/* Google Tag Manager loader and click events (Mr. Washington English Academy).

   No cookie banner: analytics loads on page view (notice in the privacy dialog).
   Consent Mode v2 keeps ad signals denied; only analytics_storage is granted.
   Nothing personal is ever pushed to dataLayer: only which kind of link was clicked.
   Opt-out token: localStorage "mrw-cookie-consent" = "denied" skips GTM. */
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

  const optedOut = () => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "denied";
    } catch {
      return false;
    }
  };

  let gtmLoaded = false;
  const loadGtm = () => {
    if (!GTM_READY || gtmLoaded) return;
    gtmLoaded = true;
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

  if (!optedOut()) loadGtm();

  /* Click events (no personal data): WhatsApp, level test and email links. */
  document.addEventListener("click", (event) => {
    if (!gtmLoaded) return;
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
