import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, Star } from "lucide-react";
import { testimonials } from "../data/testimonials";
import "./Testimonials.css";

const AUTOPLAY_MS = 6000;

/** Native scroll-snap carousel: swipe and trackpad work without a slider library. */
export function Testimonials() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [perView, setPerView] = useState(1);
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const reduceMotion = useReducedMotion();
  const pageCount = Math.ceil(testimonials.length / perView);

  /** Scroll offset of the first card on a page, clamped to the end of the track. */
  const offsetOf = useCallback((index: number) => {
    const track = trackRef.current!;
    const cards = track.children as HTMLCollectionOf<HTMLElement>;
    const first = cards[Math.min(index * perView, cards.length - 1)];
    return Math.min(first.offsetLeft - cards[0].offsetLeft, track.scrollWidth - track.clientWidth);
  }, [perView]);

  const goTo = useCallback((index: number) => {
    const target = (index + pageCount) % pageCount;
    trackRef.current?.scrollTo({ left: offsetOf(target), behavior: reduceMotion ? "auto" : "smooth" });
    setPage(target);
  }, [offsetOf, pageCount, reduceMotion]);

  useEffect(() => {
    const track = trackRef.current!;
    const measure = () => {
      const card = track.firstElementChild as HTMLElement;
      setPerView(Math.max(1, Math.round(track.clientWidth / card.offsetWidth)));
    };
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    const visibility = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    visibility.observe(track);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  const syncPage = () => {
    const { scrollLeft } = trackRef.current!;
    let nearest = 0;
    for (let index = 1; index < pageCount; index++) {
      if (Math.abs(offsetOf(index) - scrollLeft) < Math.abs(offsetOf(nearest) - scrollLeft)) nearest = index;
    }
    setPage(nearest);
  };

  const autoplaying = playing && !reduceMotion && !hovered && !focused && inView;

  useEffect(() => {
    if (!autoplaying) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) goTo(page + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplaying, goTo, page]);

  return (
    <section
      className="voices"
      aria-roledescription="carousel"
      aria-labelledby="voices-title"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="wrap">
        <div className="voices-head">
          <div>
            <p className="kicker">Traveller notes</p>
            <h2 id="voices-title">What our travellers say</h2>
          </div>
          <div className="voices-controls">
            {!reduceMotion && (
              <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause automatic rotation" : "Start automatic rotation"}>
                {playing ? <Pause size={17} /> : <Play size={17} />}
              </button>
            )}
            <button type="button" onClick={() => goTo(page - 1)} aria-label="Previous testimonials"><ChevronLeft /></button>
            <button type="button" onClick={() => goTo(page + 1)} aria-label="Next testimonials"><ChevronRight /></button>
          </div>
        </div>

        <ul className="voices-track" tabIndex={0} aria-label="Traveller reviews" ref={trackRef} onScroll={syncPage} onPointerDown={(event) => event.pointerType === "touch" && setPlaying(false)}>
          {testimonials.map((item) => (
            <li key={item.name}>
              <figure>
                <span className="voices-mark" aria-hidden="true">&ldquo;</span>
                <div className="voices-stars" role="img" aria-label={`Rated ${item.rating} out of 5`}>
                  {Array.from({ length: item.rating }, (_, star) => <Star key={star} size={15} aria-hidden="true" />)}
                </div>
                <blockquote>{item.comment}</blockquote>
                <figcaption>
                  <span aria-hidden="true">{item.avatar}</span>
                  <div><strong>{item.name}</strong><small>{item.tour}</small></div>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <div className="voices-dots">
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Show testimonials, page ${index + 1} of ${pageCount}`}
              aria-current={index === page ? "true" : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
