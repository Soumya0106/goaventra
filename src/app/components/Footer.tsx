import { Link } from "react-router-dom";
import { ArrowUp, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { logo } from "../lib/images";
import { analyticsConfigured } from "../lib/analytics";
import { REOPEN_CONSENT } from "./AnalyticsConsent";

const groups = [
  { heading: "Explore", links: [
    ["Tour packages", "/packages"], ["Across India", "/packages?type=domestic"],
    ["International", "/packages?type=international"], ["Char Dham Yatra", "/chardham-yatra"],
    ["Travel gallery", "/gallery"],
  ] },
  { heading: "GoAventra", links: [
    ["About us", "/about"], ["Group tours", "/packages?search=group"],
    ["Corporate trips", "/packages?search=corporate"], ["Spiritual tours", "/packages?search=spiritual"],
    ["Contact us", "/contact"], ["Plan a trip", "/inquiry"],
  ] },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand-mark" onClick={() => window.scrollTo(0, 0)}>
            <img src={logo} alt="GoAventra home" width={360} height={240}/>
          </Link>
          <p>Handpicked holidays, pilgrimages and group journeys across India and beyond.</p>
          <div className="socials">
            <a href="https://instagram.com/goaventra" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={19}/></a>
            <a href="https://www.facebook.com/GoAventra/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook size={18}/></a>
          </div>
        </div>
        {groups.map(group => (
          <div key={group.heading}>
            <h3>{group.heading}</h3>
            {group.links.map(([name, path]) => <Link key={path} to={path} onClick={() => window.scrollTo(0, 0)}>{name}</Link>)}
          </div>
        ))}
        <div className="footer-contact">
          <h3>Get in touch</h3>
          <div><Phone size={17}/><div>
            <a href="tel:+917457042625">+91 7457042625</a>
            <a href="tel:+917819812625">+91 7819812625</a>
          </div></div>
          <a href="mailto:booking@goaventra.com"><Mail size={18}/> booking@goaventra.com</a>
          <a href="https://wa.me/917819812625" target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18}/> Chat on WhatsApp
          </a>
          <div><MapPin size={18}/><div>
            <p>Head office · Dehradun, Uttarakhand</p>
            <p>Branches · Noida, Uttar Pradesh<br/>and Haridwar, Uttarakhand</p>
          </div></div>
        </div>
      </div>
      <div className="footer-base">
        <p>© {new Date().getFullYear()} GoAventra · MSME registered travel company</p>
        <Link to="/terms-and-conditions">Terms &amp; conditions</Link>
        <Link to="/cancellation-policy">Cancellation policy</Link>
        {analyticsConfigured && <button type="button" onClick={() => window.dispatchEvent(new Event(REOPEN_CONSENT))}>Analytics preferences</button>}
        <button aria-label="Back to top" onClick={() => window.scrollTo(0, 0)}><ArrowUp size={18}/></button>
      </div>
    </footer>
  );
}
