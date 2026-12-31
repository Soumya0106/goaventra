import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, ChevronDown, Heart, Menu, Phone, Search, X } from "lucide-react";
import { logo } from "../lib/images";
import { allPackages } from "../data/packages";
import { packageToDetailsPath } from "../data/packageRouting";
import { useList, wishlist } from "../lib/saved";
import { whatsappUrl } from "../lib/whatsapp";
import "./navigation.css";

const links = [
  ["Home", "/"], ["Packages", "/packages"], ["Char Dham", "/chardham-yatra"],
  ["About", "/about"], ["Gallery", "/gallery"], ["Contact", "/contact"],
];

function BookingLinks() {
  return (
    <div className="booking-links">
      <a className="nav-icon" href="tel:+917819812625" aria-label="Call GoAventra">
        <Phone size={18}/><span>Call us</span>
      </a>
      <a className="book-link" href={whatsappUrl("Hi GoAventra, I would like to plan a trip.")} target="_blank" rel="noopener noreferrer">
        Book now <ArrowUpRight size={17}/>
      </a>
    </div>
  );
}

export function Navbar() {
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const [packagesOpen, setPackagesOpen] = useState(false);
  const [query, setQuery] = useState("");
  const nav = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const packageToggle = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const saved = useList(wishlist).length;
  const term = query.trim().toLowerCase();
  const results = term ? allPackages.filter(pkg =>
    [pkg.title, pkg.location, pkg.category].some(value => value.toLowerCase().includes(term))
  ).slice(0, 5) : [];

  function close() {
    setPanel(null);
    setPackagesOpen(false);
    setQuery("");
  }

  useEffect(close, [location.key]);

  useEffect(() => {
    const outside = (event: Event) => {
      if (!nav.current?.contains(event.target as Node)) close();
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);

  return (
    <nav ref={nav} className="site-nav" aria-label="Main" onKeyDown={e => {
      if (e.key !== "Escape") return;
      if (packagesOpen) {
        setPackagesOpen(false);
        packageToggle.current?.focus();
      } else {
        (panel === "menu" ? menuToggle : searchToggle).current?.focus();
        close();
      }
    }}>
      <div className="nav-row">
        <Link className="brand-mark" to="/" onClick={() => window.scrollTo(0, 0)}>
          <img src={logo} alt="GoAventra home" width={360} height={240}/>
        </Link>
        <div className="nav-tools">
          <button ref={searchToggle} className="nav-icon" aria-label="Search packages"
            aria-expanded={panel === "search"} aria-controls="travel-search"
            onClick={() => { close(); if (panel !== "search") setPanel("search"); }}>
            {panel === "search" ? <X/> : <Search size={20}/>}
          </button>
          <Link className="nav-icon saved-link" to="/saved" aria-label={`Saved trips${saved ? `, ${saved}` : ""}`}>
            <Heart size={20}/>{saved > 0 && <b aria-hidden="true">{saved}</b>}
          </Link>
          <BookingLinks/>
          <button ref={menuToggle} className="nav-icon menu-toggle" aria-label="Menu"
            aria-expanded={panel === "menu"} aria-controls="travel-links"
            onClick={() => { close(); if (panel !== "menu") setPanel("menu"); }}>
            {panel === "menu" ? <X/> : <Menu/>}
          </button>
        </div>
        <div id="travel-links" className="nav-list" data-open={panel === "menu"}>
          {links.map(([name, path]) => (
            <div key={path} className="nav-entry" onMouseLeave={event => {
              if (path === "/packages" && !panel && !event.currentTarget.contains(document.activeElement)) {
                setPackagesOpen(false);
              }
            }} onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setPackagesOpen(false);
            }}>
              <NavLink to={path} onClick={close} onPointerEnter={event => {
                if (event.pointerType === "mouse" && !panel && window.matchMedia("(min-width: 1024px)").matches) {
                  setPackagesOpen(path === "/packages");
                }
              }}>{name}</NavLink>
              {path === "/packages" && <>
                <button ref={packageToggle} aria-label="Package categories" aria-expanded={packagesOpen}
                  aria-controls="trip-types" onClick={() => setPackagesOpen(!packagesOpen)}>
                  <ChevronDown size={16}/>
                </button>
                {packagesOpen && <div id="trip-types">
                  <Link to="/packages?type=domestic" onClick={close}>Domestic packages</Link>
                  <Link to="/packages?type=international" onClick={close}>International packages</Link>
                </div>}
              </>}
            </div>
          ))}
          <BookingLinks/>
        </div>
      </div>
      {panel === "search" && (
        <div id="travel-search">
          <form role="search" onSubmit={e => {
            e.preventDefault();
            if (term) navigate("/packages?search=" + encodeURIComponent(query.trim()));
          }}>
            <div>
              <Search size={20}/>
              <input autoFocus type="search" aria-label="Destination or package" value={query}
                placeholder="Destination or package" onChange={e => setQuery(e.target.value)}/>
              <button className="book-link">Search</button>
            </div>
            {results.map(pkg => (
              <Link key={pkg.id} to={packageToDetailsPath(pkg)}>{pkg.title}<ArrowUpRight size={16}/></Link>
            ))}
          </form>
        </div>
      )}
    </nav>
  );
}
