import { kashmir } from "../lib/images";
import { ExplorerPage } from "../components/ExplorerPage";
import { useEffect, useRef, useState } from 'react';
import { Lightbox } from '../components/Lightbox';
import { motion } from 'motion/react';
import { Instagram, ExternalLink, ArrowRight, Play } from 'lucide-react';
import { ImageWithFallback } from '../components/media/ImageWithFallback';

const galleryImages = [
  { url: kashmir, caption: 'Houseboats on the lake', location: 'Kashmir' },
  {
    url: 'https://images.unsplash.com/photo-1653675838191-2f17f0cdf278?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGFyZGhhbSUyMHRlbXBsZSUyMHNwaXJpdHVhbCUyMGluZGlhfGVufDF8fHx8MTc3MDU3NDAwNHww&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Chardham - Sacred Journey',
    location: 'Uttarakhand',
  },
  {
    url: 'https://images.unsplash.com/photo-1713063968789-adf139c4a1eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW5hbGklMjB2YWxsZXklMjBuYXR1cmUlMjBtb3VudGFpbnxlbnwxfHx8fDE3NzA1NzQwMDV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Manali Valley Adventure',
    location: 'Himachal Pradesh',
  },
  {
    url: 'https://images.unsplash.com/photo-1707292098561-a251b9aa4014?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aWV0bmFtJTIwaGFsb25nJTIwYmF5JTIwdHJhdmVsfGVufDF8fHx8MTc3MDU3NDAwNXww&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Vietnam Halong Bay',
    location: 'Vietnam',
  },
  {
    url: 'https://images.unsplash.com/photo-1584395631432-7542a139c76f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoaW1hbGF5YW4lMjBtb3VudGFpbnMlMjBhZHZlbnR1cmUlMjB0cmF2ZWx8ZW58MXx8fHwxNzcwNTc0MDA0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Himalayan Peaks',
    location: 'Himalayas',
  },
  {
    url: 'https://images.unsplash.com/photo-1612092208229-55bc45975f06?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNzb29yaWUlMjBoaWxscyUyMGxhbmRzY2FwZXxlbnwxfHx8fDE3NzA1NzQwMDZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Mussoorie Hills',
    location: 'Uttarakhand',
  },
  {
    url: 'https://images.unsplash.com/photo-1768410318398-fcd1dc09dfc8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91cCUyMHRyYXZlbCUyMGFkdmVudHVyZSUyMHRvdXJ8ZW58MXx8fHwxNzcwNTc0MDA2fDA&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Group Adventures',
    location: 'India',
  },
  {
    url: 'https://images.unsplash.com/photo-1748951447152-5a9992576e6b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYSUyMHRyYXZlbCUyMHRhaiUyMG1haGFsfGVufDF8fHx8MTc3MDU3NDAwN3ww&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Taj Mahal Wonders',
    location: 'Agra',
  },
  {
    url: 'https://images.unsplash.com/photo-1743586418842-742b3e80c9eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjB0ZWFtJTIwdHJhdmVsfGVufDF8fHx8MTc3MDU3NDAwN3ww&ixlib=rb-4.1.0&q=80&w=1080',
    caption: 'Corporate Team Building',
    location: 'Various Locations',
  },
];

const reels = [
  { url: 'https://www.instagram.com/reel/DUlo9rZEy04/', label: 'Watch our first reel' },
  { url: 'https://www.instagram.com/reel/DUil_9xEiLQ/', label: 'Watch our second reel' },
];

export function GalleryPage() {
  const [active, setActive] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Instagram sets its own cookies, so nothing is loaded from it until the visitor asks.
  const [showPosts, setShowPosts] = useState(false);
  const posts = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showPosts) return;

    // Instagram's iframes arrive without a title, which screen readers need.
    const observer = new MutationObserver(() =>
      posts.current?.querySelectorAll("iframe:not([title])").forEach((frame) => frame.setAttribute("title", "Instagram post by GoAventra")));
    if (posts.current) observer.observe(posts.current, { childList: true, subtree: true });

    const scriptId = "instagram-embed-script";
    const processEmbeds = () => {
      const instgrm = (window as Window & {
        instgrm?: { Embeds?: { process?: () => void } };
      }).instgrm;

      instgrm?.Embeds?.process?.();
    };

    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (!existingScript) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.async = true;
      script.src = "https://www.instagram.com/embed.js";
      script.onload = processEmbeds;
      document.body.appendChild(script);
    } else {
      existingScript.addEventListener("load", processEmbeds, { once: true });
    }

    processEmbeds();
    const timeout = window.setTimeout(processEmbeds, 500);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
      existingScript?.removeEventListener("load", processEmbeds);
    };
  }, [showPosts]);

  return (
    <ExplorerPage variant="gallery" photo="temple" label="Photo journal"
      title="Travel" accent="gallery" intro="A collection of mountain trails, temple visits and journeys overseas.">

      {/* Photo Gallery Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="mb-7"
          >
            <p className="kicker">Through the lens</p>
            <h2>Places we travel to</h2>
          </motion.div>

          <div className="photo-grid">
            {galleryImages.map((image, index) => (
              <button
                key={image.url}
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setActive(index);
                }}
              >
                <ImageWithFallback src={image.url} alt="" />
                <span className="tile-label">
                  <span className="sr-only">View photo: </span>
                  <strong>{image.caption}</strong>{" "}
                  <small>{image.location}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <Lightbox photos={galleryImages} index={active} onIndexChange={setActive} onClose={() => setActive(null)} returnFocus={opener} />

      {/* Instagram Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#063d3b] rounded-full mb-4">
              <Instagram className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl text-forest mb-2">Follow Us on Instagram</h2>
            <p className="text-gray-600 mb-6">
              Stay updated with our latest trips and travel inspiration
            </p>
            <a
              href="https://instagram.com/goaventra"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-[#063d3b] text-white px-6 py-3 rounded-full hover:bg-sea transition-colors"
            >
              <Instagram className="w-5 h-5 mr-2" />
              @goaventra
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Instagram Embed */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="text-center"
          >
            <h2 className="text-3xl md:text-4xl text-forest mb-8">Latest Instagram Posts</h2>
            {showPosts ? (
              <div ref={posts} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="relative min-w-0 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                  <blockquote
                    className="instagram-media"
                    data-instgrm-captioned
                    data-instgrm-permalink="https://www.instagram.com/p/DVywjw1IFsI/"
                    data-instgrm-version="14"
                    style={{
                      background: "#FFF",
                      border: 0,
                      margin: "0 auto",
                      maxWidth: 540,
                      minWidth: 0,
                      width: "100%",
                    }}
                  >
                    <a
                      href="https://www.instagram.com/p/DVywjw1IFsI/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View this post on Instagram
                    </a>
                  </blockquote>
                </div>

                <div className="relative min-w-0 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                  <blockquote
                    className="instagram-media"
                    data-instgrm-captioned
                    data-instgrm-permalink="https://www.instagram.com/reel/DUlo9rZEy04/"
                    data-instgrm-version="14"
                    style={{
                      background: "#FFF",
                      border: 0,
                      margin: "0 auto",
                      maxWidth: 540,
                      minWidth: 0,
                      width: "100%",
                    }}
                  >
                    <a
                      href="https://www.instagram.com/reel/DUlo9rZEy04/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View this reel on Instagram
                    </a>
                  </blockquote>
                </div>

                <div className="relative min-w-0 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                  <blockquote
                    className="instagram-media"
                    data-instgrm-captioned
                    data-instgrm-permalink="https://www.instagram.com/reel/DUil_9xEiLQ/"
                    data-instgrm-version="14"
                    style={{
                      background: "#FFF",
                      border: 0,
                      margin: "0 auto",
                      maxWidth: 540,
                      minWidth: 0,
                      width: "100%",
                    }}
                  >
                    <a
                      href="https://www.instagram.com/reel/DUil_9xEiLQ/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View this reel on Instagram
                    </a>
                  </blockquote>
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
                <p className="mb-5 text-gray-600">Posts are loaded from Instagram, which may set its own cookies.</p>
                <button type="button" onClick={() => setShowPosts(true)}
                  className="min-h-11 rounded-full bg-[#063d3b] px-6 py-3 font-semibold text-white hover:bg-sea">
                  Show Instagram posts
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-16 bg-[#f3f1ea]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl text-forest mb-4">Travel Videos</h2>
            <p className="text-xl text-gray-600">Experience our journeys through videos</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reels.map((reel) => (
              <a
                key={reel.url}
                href={reel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group aspect-video bg-forest hover:bg-sea transition-colors rounded-2xl flex flex-col items-center justify-center gap-3 text-white text-center p-4"
              >
                <Play className="w-14 h-14 rounded-full border border-white/50 p-4 fill-current" aria-hidden="true" />
                <span className="text-lg">{reel.label}</span>
                <span className="text-sm text-gray-200">Opens on Instagram</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-[#063d3b] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
          >
            <h2 className="text-3xl md:text-4xl mb-4">Want to Be Featured?</h2>
            <p className="text-xl mb-8 text-gray-200">
              Join our next trip and share your adventure with the world!
            </p>
            <a
              href="https://wa.me/917819812625"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-cta text-ink px-8 py-4 rounded-full text-lg hover:bg-cta-hover transition-colors"
            >
              Book Your Adventure
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>
          </motion.div>
        </div>
      </section>
    </ExplorerPage>
  );
}
