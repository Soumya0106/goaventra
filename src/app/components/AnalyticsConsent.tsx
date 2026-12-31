import { useEffect, useState } from "react";
import { analyticsConfigured, readConsent, setConsent } from "../lib/analytics";

export const REOPEN_CONSENT = "goaventra:analytics-preferences";

/** Renders nothing unless analytics has been configured for this build. */
export function AnalyticsConsent() {
  const [open, setOpen] = useState(() => analyticsConfigured && readConsent() === null);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(REOPEN_CONSENT, reopen);
    return () => window.removeEventListener(REOPEN_CONSENT, reopen);
  }, []);

  if (!open) return null;
  const choose = (value: "granted" | "denied") => {
    setConsent(value);
    setOpen(false);
  };
  const button = "min-h-11 flex-1 rounded-full border border-[#063d3b] px-5 font-semibold";

  return (
    <section aria-label="Analytics preferences"
      className="fixed inset-x-3 bottom-3 z-[1500] mx-auto max-w-lg rounded-2xl border border-gray-200 bg-[#faf9f6] p-5 text-[#192d2b] shadow-2xl">
      <p className="mb-3 text-sm">May we use Google Analytics to count visits and see which trips are viewed? It sets cookies. We do not send it your name, contact details or messages.</p>
      <div className="flex gap-3">
        <button type="button" className={`${button} bg-white text-[#063d3b]`} onClick={() => choose("denied")}>Decline</button>
        <button type="button" className={`${button} bg-[#063d3b] text-white`} onClick={() => choose("granted")}>Accept</button>
      </div>
    </section>
  );
}
