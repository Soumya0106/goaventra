import { MissingPage } from "../components/ExplorerPage";
import { useEffect, useMemo, useState } from "react";
import { LazyInquiryModal } from "../components/LazyInquiryModal";
import { HEADER_SIZES } from "../lib/images";
import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  MapPin,
  Users,
  Wifi,
  Car,
  BadgeCheck,
  CircleX,
} from "lucide-react";
import { CompareButton, SaveButton } from "../components/TripActions";
import { PriceBox } from "../components/PriceBox";
import { ItineraryButton } from "../components/ItineraryButton";
import { WhatsAppIcon } from "../components/icons/WhatsAppIcon";
import { formatINR, isBrochureOnly, isRouteHub, perPerson, pickupCity, startingPrice } from "../lib/catalog";
import { inquiryMessage } from "../lib/inquiry";
import { comparison, useList } from "../lib/saved";
import { whatsappUrl } from "../lib/whatsapp";
import { departureLabel, upcomingDepartures } from "../data/departures";
import "../components/booking.css";
import { ImageWithFallback } from "../components/media/ImageWithFallback";
import { allPackages } from "../data/packages";
import {
  stripPackageTitleSuffix,
  packageTitleToSlug,
  packageToDetailsPath,
} from "../data/packageRouting";
import {
  authoredSlugs,
  packageDetailsBySlug,
} from "../data/packageDetails";

const iconByFacilityKeyword: Array<{ key: string; icon: any }> = [
  { key: "wifi", icon: Wifi },
  { key: "transport", icon: Car },
  { key: "pickup", icon: Car },
];

function getFacilityIcon(facility: string) {
  const normalized = facility.toLowerCase();
  const found = iconByFacilityKeyword.find((entry) => normalized.includes(entry.key));
  return found?.icon || BadgeCheck;
}

export function PackageDetailsPage() {
  const { slug } = useParams();
  const pkg = allPackages.find((entry) => packageTitleToSlug(entry.title) === slug);
  const details = slug ? packageDetailsBySlug[slug] : undefined;
  const fallbackPackage = details
    ? {
        id: -1,
        title:
          slug
            ?.split("-")
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" ") ?? "Package",
        location: details.pickup,
        duration: `${Math.max(details.itinerary.length, 1)} Days`,
        groupSize: "On Request",
        departure: "On Request",
        price: details.pricingOptions?.[0]?.price ?? "On Request",
        originalPrice: details.pricingOptions?.[0]?.originalPrice ?? "",
        image: allPackages[0]?.image ?? "",
        category: details.travelStyles[0] ?? "Tour",
      }
    : undefined;
  const packageData = pkg ?? fallbackPackage;
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [selectedPricingIndex, setSelectedPricingIndex] = useState(0);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [travelerCount, setTravelerCount] = useState(1);
  const comparing = useList(comparison).length;
  // For packages that exist in packages.ts, use that as single source of truth for pricing.
  const pricingOptions = pkg ? [] : details?.pricingOptions ?? [];

  const similarPackages = useMemo(() => {
    if (!packageData) {
      return allPackages.slice(0, 3);
    }

    return allPackages
      .filter((entry) => entry.id !== packageData.id)
      .sort(
        (a, b) =>
          Number(b.category === packageData.category) -
          Number(a.category === packageData.category),
      )
      .slice(0, 3);
  }, [packageData]);

  useEffect(() => {
    setSelectedPricingIndex(0);
    setTravelerCount(1);
  }, [slug]);

  if (!details || !packageData) {
    return <MissingPage trip />;
  }

  const originalPrice =
    packageData.originalPrice &&
    packageData.originalPrice !== packageData.price
      ? packageData.originalPrice
      : null;
  const selectedPricingOption = pricingOptions[selectedPricingIndex] ?? pricingOptions[0];
  const selectedOriginalPrice = selectedPricingOption?.originalPrice ?? originalPrice;
  const displayedPrice = selectedPricingOption?.price ?? packageData.price;

  const startingOnly = Boolean(pkg && isBrochureOnly(pkg));
  const outlineOnly = !startingOnly && !authoredSlugs.has(slug ?? "");
  const pickupPoint = (pkg && pickupCity(pkg)) ?? details.pickup;
  const dates = upcomingDepartures(slug ?? "");
  const each = pkg ? perPerson(pkg, travelerCount) : null;
  const priceText = each !== null ? formatINR(each) : displayedPrice;
  const whatsappHref = whatsappUrl(inquiryMessage("Trip enquiry from the GoAventra website", [
    ["Package", packageData.title],
    ["Travellers", pkg ? travelerCount : undefined],
    ["Pickup", pickupPoint],
  ]));

  return (
    <div key={slug} className="explorer detail">
      <section className="vista compact">
        <ImageWithFallback src={packageData.image} alt={packageData.title} sizes={HEADER_SIZES} loading="eager" {...{ fetchpriority: "high" }}/>
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="breadcrumb kicker">
              <li><Link to="/">Home</Link></li>
              <li><Link to={packageData.category === "International" ? "/packages?type=international" : "/packages"}>{packageData.category.replace(/ Tours$/, "")} tours</Link></li>
              <li aria-current="page" className="sr-only">{packageData.title}</li>
            </ol>
          </nav>
          <h1>{stripPackageTitleSuffix(packageData.title)}</h1>
          <p className="flex items-center gap-2 mt-5"><MapPin size={18}/>{packageData.location}</p>
          {pkg && !isRouteHub(pkg) && (
            <div className="hero-actions">
              <SaveButton trip={pkg} showLabel />
              <CompareButton trip={pkg} showLabel />
              {comparing > 0 && <Link className="compare-link" to="/compare">View comparison ({comparing})</Link>}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8 items-start">
            <div className="space-y-8">
              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  <div className="flex items-center gap-3">
                    <Clock3 className="w-5 h-5 text-forest" />
                    <div>
                      <p className="text-xs text-gray-500">{startingOnly ? "Minimum duration" : "Duration"}</p>
                      <p className="text-forest">{packageData.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-forest" />
                    <div>
                      <p className="text-xs text-gray-500">Group Size</p>
                      <p className="text-forest">{packageData.groupSize}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-forest" />
                    <div>
                      <p className="text-xs text-gray-500">Departure</p>
                      <p className="text-forest">{departureLabel(packageData.departure)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Car className="w-5 h-5 text-forest" />
                    <div>
                      <p className="text-xs text-gray-500">Pickup</p>
                      <p className="text-forest">{pickupPoint}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-forest" />
                    <div>
                      <p className="text-xs text-gray-500">Best Season</p>
                      <p className="text-forest">{details.bestSeason}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                <h2 className="text-3xl text-forest mb-4">Trip overview</h2>
                {outlineOnly && (
                  <p className="outline-note">This is a general outline. The highlights, inclusions and day plan below are typical for this kind of trip and are confirmed when you enquire.</p>
                )}
                {startingOnly && pkg ? (
                  <p className="text-gray-700 leading-relaxed">
                    {pkg.description}. {pkg.duration} is the shortest plan for this trip; longer ones can be built around your dates. Hotels, inclusions and the day-by-day plan are set out in your quotation.
                  </p>
                ) : (
                <>
                <p className="text-gray-700 leading-relaxed mb-6">
                  {`Start and end this journey with comfort, curated sightseeing, and local experiences across ${packageData.location}. This ${packageData.duration} package is designed for travelers who want seamless planning and memorable moments.`}
                </p>

                <h3 className="text-xl text-forest mb-3">Highlights</h3>
                <ul className="space-y-2 mb-8">
                  {details.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2 text-gray-700">
                      <CheckCircle2 className="w-4 h-4 mt-1 text-ember flex-shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-lg text-forest mb-3">Price Includes</h4>
                    <ul className="space-y-2">
                      {details.includes.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-gray-700">
                          <CheckCircle2 className="w-4 h-4 mt-1 text-green-600 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-lg text-forest mb-3">Price Excludes</h4>
                    <ul className="space-y-2">
                      {details.excludes.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-gray-700">
                          <CircleX className="w-4 h-4 mt-1 text-ember flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                </>
                )}
              </div>

              {details.itinerary.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                <h2 className="text-3xl text-forest mb-6">{outlineOnly ? "Sample day plan" : "Day by day"}</h2>
                <div className="space-y-4">
                  {details.itinerary.map((item, index) => (
                    <details key={index} open={index === 0}>
                      <summary><span>{item.day}</span> {item.title}</summary>
                      <p>{item.description}</p>
                    </details>
                  ))}
                </div>
              </div>
              )}

              <div className={details.travelStyles.length > 0 ? "grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6" : "grid gap-6"}>
                {details.travelStyles.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                  <h3 className="text-2xl text-forest mb-4">Travel Styles</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {details.travelStyles.map((style) => (
                      <div key={style} className="inline-flex items-center gap-2 text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-ember" />
                        {style}
                      </div>
                    ))}
                  </div>
                </div>
                )}
                <aside className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                  <h3 className="text-2xl text-forest mb-4">Why Book With Us?</h3>
                  <ul className="space-y-4 text-gray-700">
                    <li className="flex items-start gap-2">
                      <BadgeCheck className="w-4 h-4 mt-1 text-ember" />
                      No-hassle best price guidance
                    </li>
                    <li className="flex items-start gap-2">
                      <BadgeCheck className="w-4 h-4 mt-1 text-ember" />
                      Customer support 24/7
                    </li>
                    <li className="flex items-start gap-2">
                      <BadgeCheck className="w-4 h-4 mt-1 text-ember" />
                      Hand-picked stays and activities
                    </li>
                  </ul>
                </aside>
              </div>

              {details.facilities.length > 0 && (
              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                <h3 className="text-2xl text-forest mb-4">Facilities</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {details.facilities.map((facility) => {
                    const FacilityIcon = getFacilityIcon(facility);
                    return (
                      <div key={facility} className="flex items-center gap-3 text-gray-700">
                        <FacilityIcon className="w-4 h-4 text-forest" />
                        {facility}
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                <h2 className="text-3xl text-forest mb-5">FAQs</h2>
                <div className="space-y-3">
                  {details.faqs.map((faq, index) => {
                    const isOpen = openFaqIndex === index;
                    return (
                      <div key={faq.question} className="border border-gray-100 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                          aria-expanded={isOpen}
                          className="w-full px-4 py-4 flex items-center justify-between text-left bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <span className="text-forest">{faq.question}</span>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-forest" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-forest" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-4 py-4 text-gray-700 bg-white">{faq.answer}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-7 shadow-sm">
                <h2 className="text-3xl text-forest mb-6">You Might Also Like</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {similarPackages.map((item) => (
                    <Link
                      key={item.id}
                      to={packageToDetailsPath(item)}
                      className="group border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      <div className="h-40 overflow-hidden">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-lg text-forest line-clamp-2 mb-2">{item.title}</p>
                        <p className="text-sm text-gray-600">{item.location}</p>
                        <p className="text-green-700 mt-2">{isRouteHub(item) ? "See routes" : `From ${formatINR(startingPrice(item) ?? 0)} / person`}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <aside id="price-box" className="price-aside sticky top-24 scroll-mt-24 bg-white border border-gray-100 rounded-2xl shadow-sm">
              <div className="p-6 border-b border-gray-100">
                {pkg ? (
                  <PriceBox key={pkg.id} trip={pkg} travellers={travelerCount} onChange={setTravelerCount} />
                ) : (
                  <>
                    <p className="price-caption">Price per person</p>
                    {selectedOriginalPrice && <p className="price-was"><s>{selectedOriginalPrice}</s></p>}
                    <p className="price-each">{displayedPrice}</p>
                    {pricingOptions.length > 0 && (
                      <div className="mt-4">
                        <label htmlFor="pricing-tier" className="block text-xs text-gray-600 mb-2">
                          Choose package category
                        </label>
                        <select
                          id="pricing-tier"
                          value={selectedPricingIndex}
                          onChange={(e) => setSelectedPricingIndex(Number(e.target.value))}
                          className="w-full min-h-11 px-3 py-2 border border-gray-300 rounded-lg text-forest"
                        >
                          {pricingOptions.map((option, index) => (
                            <option key={option.label} value={index}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="p-6 space-y-3">
                <button type="button" onClick={() => setShowInquiryModal(true)} className="detail-button primary">
                  Enquire now
                </button>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="detail-button whatsapp">
                  <WhatsAppIcon size={19} /> Ask on WhatsApp
                </a>
                {pkg && !isRouteHub(pkg) && <ItineraryButton key={pkg.id} trip={pkg} travellers={travelerCount} />}
                <p className="text-sm text-forest">
                  {dates.length > 0 ? `Confirmed departures: ${dates.join(", ")}.` : "Tell us your preferred date. Availability is subject to confirmation."}
                </p>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Final fare depends on departure date, group size, and room sharing preference.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
      <LazyInquiryModal
        isOpen={showInquiryModal}
        onClose={() => setShowInquiryModal(false)}
        packageName={packageData.title}
        pickup={pickupPoint}
        travellers={pkg ? travelerCount : undefined}
      />
      <div className="booking-bar">
        <a className="booking-price" href="#price-box">
          <strong>{startingOnly && "From "}{priceText}</strong>
          <span>per person{pkg && ` · ${travelerCount} ${travelerCount === 1 ? "traveller" : "travellers"}`}</span>
        </a>
        <button type="button" onClick={() => setShowInquiryModal(true)}>Enquire now</button>
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Ask about this trip on WhatsApp"><WhatsAppIcon size={23} /></a>
      </div>
    </div>
  );
}
