import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { allPackages } from "../data/packages";
import { TripCard } from "./TripCard";
import { ImageWithFallback } from "./media/ImageWithFallback";
import "./TravelRails.css";

const featured = allPackages.filter(pkg => [20, 4, 22, 105, 2, 10, 11, 107].includes(pkg.id));
const destinations: [string, number][] = [
  ["Kashmir", 105], ["Kerala", 107], ["Himachal Pradesh", 2], ["Bali", 113],
  ["Uttarakhand", 3], ["Vietnam", 4], ["Dubai", 10], ["Andaman", 11],
];

  function Rail({ title, interval, children }: { title: string; interval: number; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: 0.2 });
  const reduced = useReducedMotion();
  const [viewport, api] = useEmblaCarousel({ loop: true, align: "start", duration: reduced ? 0 : 32 });
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    if (!api) return;
    const down = () => setDrag(true);
    const up = () => setDrag(false);
    api.on("pointerDown", down).on("pointerUp", up);
    return () => { api.off("pointerDown", down).off("pointerUp", up); };
  }, [api]);

  useEffect(() => {
    if (!api || !visible || paused || hover || focus || drag || reduced) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector('[role="dialog"]')) api.scrollNext();
    }, interval);
    return () => window.clearInterval(timer);
  }, [api, visible, paused, hover, focus, drag, reduced, interval]);

  return (
    <section ref={section} className="travel-rail" aria-label={title} aria-roledescription="carousel"
      onPointerEnter={e => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}>
      <div className="rail-heading">
        <h2>{title}</h2>
        <div>
          <Link to="/packages">View all <ArrowRight size={16}/></Link>
          <button aria-label={"Previous slide in " + title} onClick={() => api?.scrollPrev()}><ChevronLeft size={19}/></button>
          {!reduced && <button aria-label={(paused ? "Play " : "Pause ") + title} onClick={() => {
            setPaused(!paused);
            if (paused) setFocus(false);
          }}>
            {paused ? <Play size={16}/> : <Pause size={16}/>}
          </button>}
          <button aria-label={"Next slide in " + title} onClick={() => api?.scrollNext()}><ChevronRight size={19}/></button>
        </div>
      </div>
      <div ref={viewport} className="rail-window">
        <div className="rail-track">{children}</div>
      </div>
    </section>
  );
}

export function TravelRails() {
  return (
    <>
      <Rail title="Top Travel Packages" interval={5200}>
        {featured.map(pkg => <TripCard key={pkg.id} pkg={pkg}/>)}
      </Rail>
      <Rail title="Most Loved Travel Destinations" interval={4300}>
        {destinations.map(([name, id]) => {
          const trip = allPackages.find(pkg => pkg.id === id);
          return trip && (
            <Link key={id} className="destination-tile" to={"/packages?search=" + encodeURIComponent(name)}>
              <ImageWithFallback src={trip.image} alt=""/>
              <span>{name} <ArrowUpRight size={20}/></span>
            </Link>
          );
        })}
      </Rail>
    </>
  );
}
