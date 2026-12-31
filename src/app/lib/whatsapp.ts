import { track } from "./analytics";

/** Single source for the inquiry number. Opening this link does not send anything. */
export const WHATSAPP_NUMBER = "917819812625";

export function whatsappUrl(message?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Opens WhatsApp in a new tab and returns the link so the page can offer it again. */
export function openWhatsApp(message: string) {
  const url = whatsappUrl(message);
  // The message itself holds personal details and is never passed on.
  track("inquiry_handoff", { page_path: location.pathname });
  window.open(url, "_blank", "noopener,noreferrer");
  return url;
}
