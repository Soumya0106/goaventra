/**
 * Google Analytics 4, switched off unless VITE_GA_MEASUREMENT_ID holds a valid id AND the visitor agrees.
 * Never pass names, phone numbers, email addresses, messages or free search text to track().
 */
const ID: string = import.meta.env.VITE_GA_MEASUREMENT_ID ?? "";
const CONSENT_KEY = "goaventra.analytics-consent";

export const analyticsConfigured = /^G-[A-Z0-9]{6,}$/.test(ID);
export type Consent = "granted" | "denied" | null;

export function readConsent(): Consent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

type AnalyticsWindow = Window & { dataLayer?: unknown[] };
let active = false;
let lastPage = "";

function gtag(..._args: unknown[]) {
  // gtag.js only accepts the arguments object itself, not an array.
  // eslint-disable-next-line prefer-rest-params
  (window as AnalyticsWindow).dataLayer!.push(arguments);
}

function start() {
  if (active) return;
  active = true;
  (window as AnalyticsWindow).dataLayer ??= [];
  gtag("js", new Date());
  // Page views are sent by hand so route changes are counted once.
  gtag("config", ID, { send_page_view: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.appendChild(script);
  document.addEventListener("click", (event) => {
    const link = (event.target as Element).closest?.('a[href*="wa.me/"]');
    if (link) track("whatsapp_click", { page_path: location.pathname });
  }, true);
}

export function track(name: string, params: Record<string, string | number> = {}) {
  if (active && readConsent() === "granted") gtag("event", name, params);
}

export function trackPage(path: string, title: string) {
  if (path === lastPage || !active || readConsent() !== "granted") return;
  lastPage = path;
  gtag("event", "page_view", { page_location: location.origin + path, page_title: title });
  const slug = /^\/packages\/([^/?]+)$/.exec(path)?.[1];
  if (slug) track("view_item", { item_id: slug });
}

export function setConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage is blocked: nothing is remembered, so nothing is tracked.
  }
  // Google's documented switch, so withdrawing consent also stops its automatic events.
  (window as unknown as Record<string, boolean>)[`ga-disable-${ID}`] = value !== "granted";
  if (value === "granted" && analyticsConfigured) {
    start();
    lastPage = "";
    trackPage(location.pathname, document.title);
  }
}

if (analyticsConfigured && readConsent() === "granted") start();
