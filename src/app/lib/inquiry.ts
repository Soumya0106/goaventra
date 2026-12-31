import { useCallback, useRef, useState } from "react";
import { openWhatsApp } from "./whatsapp";

/** 8 to 15 digits, with an optional leading + and spaces, brackets or hyphens. */
export const PHONE_PATTERN = "(?=(?:\\D*\\d){8,15}\\D*$)\\+?[0-9 \\(\\)\\-]+";
export const PHONE_HINT = "Enter a phone number with 8 to 15 digits";
/** Rejects values made only of spaces. */
export const NAME_PATTERN = ".*\\S.*";

/** Today in the visitor's own time zone, as a date input expects it. */
export function todayISO(now = new Date()) {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function inquiryMessage(heading: string, fields: Array<[string, string | number | undefined]>) {
  const lines = fields
    .filter(([, value]) => value !== undefined && String(value).trim() !== "")
    .map(([label, value]) => `*${label}:* ${String(value).trim()}`);
  return `*${heading}*\n\n${lines.join("\n")}`;
}

/** Opens the WhatsApp draft once, ignoring an immediate double submit. */
export function useHandoff() {
  const [sentUrl, setSentUrl] = useState("");
  const last = useRef({ message: "", at: 0 });

  const send = useCallback((message: string) => {
    const now = Date.now();
    if (message === last.current.message && now - last.current.at < 3000) return;
    last.current = { message, at: now };
    setSentUrl(openWhatsApp(message));
  }, []);
  const reset = useCallback(() => setSentUrl(""), []);

  return { sentUrl, send, reset };
}
