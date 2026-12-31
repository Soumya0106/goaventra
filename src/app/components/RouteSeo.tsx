import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { allPackages } from "../data/packages";
import { packageTitleToSlug, packageToDetailsPath, stripPackageTitleSuffix } from "../data/packageRouting";
import { trackPage } from "../lib/analytics";
import { readFilters } from "../lib/catalog";
import { SITE_URL } from "../lib/site";

type Seo = { title: string; description: string; path: string; image?: string; noindex?: boolean; jsonLd?: object[] };

const DEFAULT_IMAGE = "/og-image.jpg";

const pages: Record<string, [title: string, description: string]> = {
  "/": ["GoAventra - Where Adventure Begins | Tours & Travel", "Holidays, pilgrimages and group journeys across India and beyond. Browse GoAventra packages and enquire on WhatsApp."],
  "/packages": ["Domestic Tour Packages | GoAventra", "Browse GoAventra tour packages across India: pilgrimages, hill stations, adventure and group trips, with prices per person."],
  "/chardham-yatra": ["Chardham Yatra Packages | GoAventra", "Char Dham Yatra routes to Yamunotri, Gangotri, Kedarnath and Badrinath from Haridwar and Delhi, and by helicopter."],
  "/about": ["About Us | GoAventra", "About GoAventra, a travel company with its head office in Dehradun, Uttarakhand."],
  "/gallery": ["Gallery | GoAventra", "Photos of destinations covered by GoAventra journeys."],
  "/contact": ["Contact Us | GoAventra", "Call, message on WhatsApp or send an enquiry to GoAventra."],
  "/inquiry": ["Package Inquiry | GoAventra", "Tell GoAventra where and when you want to travel, then send your enquiry on WhatsApp."],
  "/terms-and-conditions": ["Terms & Conditions | GoAventra", "Booking terms and conditions for GoAventra trips."],
  "/cancellation-policy": ["Cancellation Policy | GoAventra", "Cancellation and refund policy for GoAventra trips."],
  "/saved": ["Saved trips | GoAventra", "Trips you saved on this device."],
  "/compare": ["Compare trips | GoAventra", "Compare GoAventra trips side by side."],
};

/** Detail pages that exist without a listing. Kept reachable, but not offered to search engines. */
const unlisted: Record<string, string> = {
  "kashmir-valley-escape": "Kashmir Valley Escape",
  "kerala-backwaters-retreat": "Kerala Backwaters Retreat",
};

const absolute = (url: string) => new URL(url, `${SITE_URL}/`).href;

function breadcrumbs(items: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
  };
}

export function seoFor(pathname: string, search: string): Seo {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  // The listing shows international, domestic or every trip, depending on the address.
  const region = path === "/packages" ? readFilters(new URLSearchParams(search)).region : undefined;
  if (region === "international") {
    return {
      title: "International Tour Packages | GoAventra",
      description: "Browse GoAventra international tour packages with duration and price per person.",
      path: "/packages?type=international",
    };
  }
  if (region === "all") {
    return { title: "Tour Packages | GoAventra", description: pages["/packages"][1], path };
  }
  if (pages[path]) {
    const [title, description] = pages[path];
    return { title, description, path, noindex: path === "/saved" || path === "/compare" };
  }

  const slug = /^\/packages\/([^/]+)$/.exec(path)?.[1];
  const trip = slug ? allPackages.find((pkg) => packageTitleToSlug(pkg.title) === slug) : undefined;
  if (slug && trip) {
    const name = stripPackageTitleSuffix(trip.title);
    const canonical = packageToDetailsPath(trip);
    const description = `${name}: ${trip.location}, ${trip.duration}. ${trip.description}. Enquire with GoAventra.`;
    // Social previews cannot show the drawn placeholder, so those pages use the site image.
    const photo = /\.svg|^data:/.test(trip.image) ? DEFAULT_IMAGE : trip.image;
    return {
      title: `${name} | GoAventra`,
      description,
      path: canonical,
      image: photo,
      jsonLd: [
        breadcrumbs([["Home", "/"], ["Packages", "/packages"], [name, canonical]]),
        {
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name,
          description,
          image: absolute(photo),
          provider: { "@type": "TravelAgency", name: "GoAventra", url: SITE_URL },
        },
      ],
    };
  }

  if (slug && unlisted[slug]) {
    return { title: `${unlisted[slug]} | GoAventra`, description: `${unlisted[slug]} by GoAventra.`, path, noindex: true };
  }

  return {
    title: slug ? "Package not found | GoAventra" : "Page not found | GoAventra",
    description: "This page is not available. Browse GoAventra tour packages.",
    path,
    noindex: true,
  };
}

function tag<T extends Element>(selector: string, create: () => T): T {
  return document.head.querySelector<T>(selector) ?? document.head.appendChild(create());
}

function meta(attribute: "name" | "property", key: string, content: string) {
  tag(`meta[${attribute}="${key}"]`, () => {
    const element = document.createElement("meta");
    element.setAttribute(attribute, key);
    return element;
  }).setAttribute("content", content);
}

/** Keeps the document title, meta tags, canonical link and structured data in step with the route. */
export function RouteSeo() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const seo = seoFor(pathname, search);
    const url = absolute(seo.path);
    const image = absolute(seo.image ?? DEFAULT_IMAGE);

    document.title = seo.title;
    meta("name", "description", seo.description);
    meta("name", "robots", seo.noindex ? "noindex, follow" : "index, follow");
    meta("property", "og:title", seo.title);
    meta("property", "og:description", seo.description);
    meta("property", "og:url", url);
    meta("property", "og:image", image);
    meta("name", "twitter:title", seo.title);
    meta("name", "twitter:description", seo.description);
    meta("name", "twitter:image", image);
    tag('link[rel="canonical"]', () => {
      const link = document.createElement("link");
      link.rel = "canonical";
      return link;
    }).setAttribute("href", url);

    document.head.querySelectorAll("script[data-route-jsonld]").forEach((script) => script.remove());
    for (const data of seo.jsonLd ?? []) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.routeJsonld = "";
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);
    }
    trackPage(seo.path, seo.title);
  }, [pathname, search]);

  return null;
}
