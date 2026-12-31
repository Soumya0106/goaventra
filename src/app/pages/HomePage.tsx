import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { ClosingCta, QuoteRequest, WhyGoAventra } from '../components/HomeSections';
import { Testimonials } from '../components/Testimonials';
import { CustomerProof } from '../components/CustomerProof';
import { TravelRails } from '../components/TravelRails';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { kashmir as lake, HERO_SIZES, srcSetFor, chardham as chardhamHero, kedarnath as kedarnathHero, badrinath as badrinathHero } from "../lib/images";
import { LazyInquiryModal } from '../components/LazyInquiryModal';
import { allPackages } from '../data/packages';
import { useState, useEffect, useRef } from 'react';
const scenes = [
  { image: lake, name: 'Kashmir' },
  { image: kedarnathHero, name: 'Kedarnath' },
  { image: badrinathHero, name: 'Badrinath' },
];

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredPackages, setFilteredPackages] = useState<typeof allPackages>([]);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLFormElement>(null);
  const [showInquiryModal, setShowInquiryModal] = useState(false);

  // Close suggestions when clicking outside


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter packages based on search query
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      const matches = allPackages
        .filter(
          (pkg) =>
            pkg.title.toLowerCase().includes(query) ||
            pkg.location.toLowerCase().includes(query) ||
            pkg.category.toLowerCase().includes(query),
        )
        .slice(0, 5);
      setFilteredPackages(matches);
      setShowSuggestions(matches.length > 0);
    } else {
      setFilteredPackages([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const handleSuggestionClick = (packageTitle: string) => {
    findTrips(packageTitle);
    setSearchQuery("");
    setShowSuggestions(false);
  };

  const [scene, setScene] = useState(0);
  // Only download a landscape once the visitor asks to see it.
  const [seen, setSeen] = useState([0]);
  function showScene(next: number) {
    setSeen(list => list.includes(next) ? list : [...list, next]);
    setScene(next);
  }
  const [budget, setBudget] = useState("");
  const [duration, setDuration] = useState("");

  function findTrips(destination: string) {
    const params = new URLSearchParams();
    if (destination.trim()) params.set("search", destination.trim());
    if (budget) params.set("budget", budget);
    if (duration) params.set("days", duration);
    navigate("/packages?" + params);
  }

  return (
    <div className="explorer">
      <section className="vista">
        {scenes.map(({ image, name }, index) => (
          <img key={name} className="landscape" alt={name} sizes={HERO_SIZES}
            srcSet={seen.includes(index) ? srcSetFor(image) : undefined} src={seen.includes(index) ? image : undefined}
            aria-hidden={index !== scene} {...{ fetchpriority: index === 0 ? "high" : "low" }} />
        ))}
        <div className="wrap">
          <p className="kicker">GoAventra journeys</p>
          <h1><span>Extraordinary places.</span><br/><em>Unforgettable journeys.</em></h1>
          <p className="intro">Handpicked holidays and pilgrimages across India and beyond.</p>
          <div className="actions">
            <Link to="/packages">Explore packages <ArrowRight size={17}/></Link>
            <button onClick={() => setShowInquiryModal(true)}>Plan my trip</button>
          </div>
          <div className="scenes">
            <span aria-live="polite"><MapPin size={16}/> {scenes[scene].name}</span>
            <button aria-label="Previous landscape" onClick={() => showScene((scene + scenes.length - 1) % scenes.length)}><ChevronLeft/></button>
            <button aria-label="Next landscape" onClick={() => showScene((scene + 1) % scenes.length)}><ChevronRight/></button>
          </div>
        </div>
      </section>
      <section className="wrap finder">
            <form ref={searchRef} onSubmit={e => {e.preventDefault(); findTrips(searchQuery)}} className="relative">
              <div className="filters">
                <label>Destination
                  <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    onFocus={() => searchQuery && setShowSuggestions(true)} placeholder="Where to?" />
                </label>
                <label>Trip length
                  <select value={duration} onChange={e => setDuration(e.target.value)}>
                    <option value="">Any duration</option>
                    <option value="5">Up to 5 days</option>
                    <option value="10">Up to 10 days</option>
                  </select>
                </label>
                <label>Budget per person
                  <select value={budget} onChange={e => setBudget(e.target.value)}>
                    <option value="">Any budget</option>
                    {[20000,50000,100000].map(n => <option key={n} value={n}>Up to ₹{n.toLocaleString('en-IN')}</option>)}
                  </select>
                </label>
                <button><Search size={19}/> Search</button>
              </div>

              {/* Autocomplete Suggestions */}
              {showSuggestions && filteredPackages.length > 0 && (
                <div
                  className="suggestions absolute left-0 right-0 mt-2 bg-white shadow-xl rounded-2xl border border-gray-200 overflow-hidden z-50"
                >
                  <div className="py-2">
                    {filteredPackages.map((pkg) => (
                      <button
                        type="button"
                        key={pkg.id}
                        onClick={() => handleSuggestionClick(pkg.title)}
                        className="w-full px-4 sm:px-6 py-4 text-left hover:bg-sand transition-colors"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="font-semibold">
                              {pkg.title}
                            </div>
                            <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                              <MapPin className="w-3 h-3" />
                              <span>{pkg.location}</span>
                              <span>&bull;</span>
                              <span>{pkg.price}</span>
                            </div>
                          </div>
                          <ArrowRight className="w-5 h-5 text-gray-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>

      </section>
      <section className="wrap picks">
        <p className="kicker">The travel edit</p>
        <TravelRails />
        <Link className="pilgrim" to="/chardham-yatra">
          <img sizes="(max-width: 1200px) 100vw, 1200px" srcSet={srcSetFor(chardhamHero)} src={chardhamHero} alt="Char Dham temples" loading="lazy" decoding="async"/>
          <div><p className="kicker">Uttarakhand</p><h2>Char Dham Yatra</h2>
          <span className="flex gap-2 mt-5">Explore pilgrimage routes <ArrowRight/></span></div>
        </Link>
      </section>

      <WhyGoAventra />
      <QuoteRequest />
      <Testimonials />
      <CustomerProof />
      <ClosingCta />
      <LazyInquiryModal isOpen={showInquiryModal} onClose={() => setShowInquiryModal(false)} />
    </div>
  );
}
