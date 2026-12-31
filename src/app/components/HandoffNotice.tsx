import { useEffect, useRef } from "react";

/** Opening WhatsApp is not the same as sending: say so, and offer the link again. */
export function HandoffNotice({ url, className = "" }: { url: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest" });
  }, [url]);

  return (
    <div ref={ref} role="status" className={`rounded-xl border border-sea/30 bg-[#eef5f2] p-4 text-forest ${className}`}>
      <p className="font-semibold">Your inquiry is ready. Continue in WhatsApp to send it.</p>
      <p className="mt-1 text-sm text-ink">
        WhatsApp didn’t open?{" "}
        <a className="font-semibold underline" href={url} target="_blank" rel="noopener noreferrer">Open it again</a>
        {" "}or call <a className="font-semibold underline whitespace-nowrap" href="tel:+917819812625">+91 78198 12625</a>.
      </p>
    </div>
  );
}
