import { useState } from "react";
import { Send } from "lucide-react";
import { LazyInquiryModal } from "./LazyInquiryModal";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";
import { whatsappUrl } from "../lib/whatsapp";
import "./ContactDock.css";

/** Floating buttons on desktop, a two-button bottom bar on phones. */
export function ContactDock() {
  const [inquiryOpen, setInquiryOpen] = useState(false);

  return (
    <>
      <div className="contact-dock" role="group" aria-label="Quick contact">
        <a className="dock-whatsapp" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          <span>WhatsApp<span className="sr-only"> chat with GoAventra, opens in a new tab</span></span>
        </a>
        <button type="button" className="dock-enquire" aria-haspopup="dialog" onClick={() => setInquiryOpen(true)}>
          <Send size={22} aria-hidden="true" />
          <span>Enquire Now</span>
        </button>
      </div>
      <LazyInquiryModal isOpen={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </>
  );
}
