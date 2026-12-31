import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import "./Lightbox.css";

export type LightboxPhoto = { url: string; caption: string; location: string };

/** Unsplash serves any width from the same URL; local files are returned unchanged. */
const sized = (url: string, width: number) => url.replace(/([?&]w=)\d+/, `$1${width}`);

function Stage({ photo }: { photo: LightboxPhoto }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);

  if (status === "failed") {
    return (
      <div className="lightbox-failed" role="alert">
        <ImageOff size={30} aria-hidden="true" />
        <p>This photo couldn’t load.</p>
        <button type="button" onClick={() => { setStatus("loading"); setAttempt(attempt + 1); }}>Try again</button>
      </div>
    );
  }

  return (
    <>
      {status === "loading" && <span className="lightbox-spinner" role="status"><span className="sr-only">Loading photo</span></span>}
      <img
        key={attempt}
        src={sized(photo.url, 1600)}
        alt={photo.caption}
        data-ready={status === "ready"}
        draggable={false}
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("failed")}
      />
    </>
  );
}

type LightboxProps = {
  photos: LightboxPhoto[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** The thumbnail that opened the viewer, so focus can go back to it. */
  returnFocus: RefObject<HTMLElement | null>;
};

export function Lightbox({ photos, index, onIndexChange, onClose, returnFocus }: LightboxProps) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const photo = index === null ? null : photos[index];
  const step = (by: number) => index !== null && onIndexChange((index + by + photos.length) % photos.length);

  useEffect(() => {
    const strip = stripRef.current;
    const current = strip?.children[index ?? 0] as HTMLElement | undefined;
    if (strip && current) strip.scrollTo({ left: current.offsetLeft - (strip.clientWidth - current.offsetWidth) / 2 });
  }, [index]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
    else if (event.key === "Home") onIndexChange(0);
    else if (event.key === "End") onIndexChange(photos.length - 1);
    else return;
    event.preventDefault();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  };

  return (
    <Dialog.Root open={photo !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="lightbox-shade" />
        <Dialog.Content
          className="lightbox"
          aria-describedby={undefined}
          onKeyDown={onKeyDown}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus.current?.focus({ preventScroll: true });
          }}
        >
          {photo && index !== null && (
            <>
              <header>
                <p aria-live="polite">{index + 1} / {photos.length}</p>
                <Dialog.Close aria-label="Close photo viewer"><X size={22} /></Dialog.Close>
              </header>
              <div
                className="lightbox-stage"
                onPointerDown={(event) => { start.current = { x: event.clientX, y: event.clientY }; }}
                onPointerUp={onPointerUp}
                onPointerCancel={() => { start.current = null; }}
              >
                <Stage key={photo.url} photo={photo} />
              </div>
              <button type="button" className="lightbox-prev" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft /></button>
              <button type="button" className="lightbox-next" onClick={() => step(1)} aria-label="Next photo"><ChevronRight /></button>
              <footer>
                <Dialog.Title>{photo.caption}</Dialog.Title>
                <p>{photo.location}</p>
                <div className="lightbox-strip" ref={stripRef}>
                  {photos.map((item, itemIndex) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => onIndexChange(itemIndex)}
                      aria-label={`Show photo ${itemIndex + 1}: ${item.caption}`}
                      aria-current={itemIndex === index ? "true" : undefined}
                    >
                      <img src={sized(item.url, 160)} alt="" loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              </footer>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
