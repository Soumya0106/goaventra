import { NAME_PATTERN, PHONE_HINT, PHONE_PATTERN } from "../lib/inquiry";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Shield, Star, Users } from "lucide-react";
import { HandoffNotice } from "./HandoffNotice";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";
import { openWhatsApp, whatsappUrl } from "../lib/whatsapp";
import "./HomeSections.css";

const reasons = [
  { icon: Shield, title: "Transparent Pricing", description: "No hidden charges, clear pricing structure" },
  { icon: Users, title: "Expert Guides", description: "Experienced and certified tour guides" },
  { icon: MapPin, title: "Best Destinations", description: "Carefully curated travel experiences" },
  { icon: Star, title: "MSME Registered", description: "Government registered travel company" },
];

export function WhyGoAventra() {
  return (
    <section className="why">
      <div className="wrap">
        <div className="why-head">
          <p className="kicker">Why travel with us</p>
          <h2>Why choose GoAventra?</h2>
        </div>
        <ul>
          {reasons.map(({ icon: Icon, title, description }) => (
            <li key={title}>
              <Icon size={24} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const emptyQuote = { name: "", phone: "", destination: "", travelers: "", message: "" };

export function QuoteRequest() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyQuote);
  const [sentUrl, setSentUrl] = useState("");

  const field = (key: keyof typeof emptyQuote) => ({
    id: `quote-${key}`,
    name: key,
    value: form[key],
    onChange: (event: { target: { value: string } }) => {
      setForm((previous) => ({ ...previous, [key]: event.target.value }));
      setSentUrl("");
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSentUrl(openWhatsApp(
      `*Quote Request from GoAventra Website*\n\n*Name:* ${form.name.trim()}\n*Phone:* ${form.phone.trim()}\n*Preferred Destination:* ${form.destination || "Not specified"}\n*Travelers:* ${form.travelers || "Not specified"}\n*Message:* ${form.message || "Not specified"}`,
    ));
  };

  return (
    <section className="wrap quote">
      <div className="quote-intro">
        <div>
          <p className="kicker">Transparent pricing</p>
          <h2>No hidden charges</h2>
          <p>We believe in complete transparency. What you see is what you pay, with no surprises.</p>
        </div>
        <button type="button" className="quote-toggle" aria-expanded={open} aria-controls="quote-form" onClick={() => setOpen(!open)}>
          {open ? "Close form" : "Get a quote"} <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <form id="quote-form" onSubmit={submit}>
          <label htmlFor="quote-name">Name *<input {...field("name")} required pattern={NAME_PATTERN} autoComplete="name" autoFocus /></label>
          <label htmlFor="quote-phone">Phone *
            <input {...field("phone")} required type="tel" inputMode="tel" autoComplete="tel"
              pattern={PHONE_PATTERN} title={PHONE_HINT} placeholder="+91 98765 43210" />
          </label>
          <label htmlFor="quote-destination">Destination<input {...field("destination")} placeholder="e.g. Kedarnath, Dubai" /></label>
          <label htmlFor="quote-travelers">Travellers<input {...field("travelers")} type="number" min={1} max={99} inputMode="numeric" /></label>
          <label htmlFor="quote-message" className="quote-wide">Travel details
            <textarea {...field("message")} rows={3} placeholder="Preferred dates, package and any requirements" />
          </label>
          <button type="submit" className="quote-send">Continue to WhatsApp <ArrowRight size={18} aria-hidden="true" /></button>
          {sentUrl && <HandoffNotice url={sentUrl} className="quote-wide" />}
        </form>
      )}
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="closing">
      <div className="wrap">
        <p className="kicker">Plan your next trip</p>
        <h2>Ready to start your adventure?</h2>
        <p>Book your holiday, or chat with us to shape the itinerary around you.</p>
        <div>
          <Link className="closing-primary" to="/packages">Explore packages <ArrowRight size={18} aria-hidden="true" /></Link>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={19} /> Chat on WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
