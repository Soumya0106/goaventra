import { HandoffNotice } from "../components/HandoffNotice";
import { NAME_PATTERN, PHONE_HINT, PHONE_PATTERN, inquiryMessage, todayISO, useHandoff } from "../lib/inquiry";
import { motion } from "motion/react";
import {
  ArrowRight,
  Send,
  SearchX,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { TripFilters, type FilterPatch } from "../components/TripFilters";
import { filterTrips, readFilters } from "../lib/catalog";
import { track } from "../lib/analytics";
import { useState, FormEvent, useEffect, useRef } from "react";
import {
  internationalPackages,
  domesticPackages,
} from "../data/packages";
import { TripCard } from "../components/TripCard";
import { kashmir as mountains, HEADER_SIZES, srcSetFor } from "../lib/images";



export function PackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  const trips = filterTrips(filters);
  const searchQuery = filters.q;
  const elsewhere = filters.region === "all" ? 0 : filterTrips({ ...filters, region: "all" }).length;

  const changeFilters = (patch: FilterPatch) => {
    const next = new URLSearchParams(searchParams);
    // Pin the current tab so that adding a filter does not silently change it.
    if (!("type" in patch) && !("search" in patch)) next.set("type", filters.region);
    if ("type" in patch && !filters.q) next.delete("search");
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (next.get("sort") === "recommended") next.delete("sort");
    // Only which controls changed is recorded, never what was typed.
    if (!("search" in patch)) track("filter", { filter: Object.keys(patch).join(",") });
    // Typing replaces the history entry; every other change can be undone with Back.
    setSearchParams(next, { replace: "search" in patch });
  };
  const clearFilters = () => setSearchParams({ type: filters.region });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",  
    package: "",
    travelDate: "",
    travelers: "",
    customPackage: "",
    message: "",
  });
  const { sentUrl, send, reset } = useHandoff();
  const inquirySectionRef = useRef<HTMLElement | null>(null);
  const packagesSectionRef = useRef<HTMLElement | null>(null);

  const handleGoToInquiry = () => {
    inquirySectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Arriving from a search elsewhere on the site lands on the results.
  useEffect(() => {
    if (!filters.q && !filters.days && !filters.budget) return;
    const timer = setTimeout(() => packagesSectionRef.current?.scrollIntoView({ block: "start" }), 100);
    return () => clearTimeout(timer);
  }, []);

  // Counted once typing pauses, with the number of results only.
  useEffect(() => {
    if (!searchQuery) return;
    const timer = setTimeout(() => track("search", { results: trips.length }), 1000);
    return () => clearTimeout(timer);
  }, [searchQuery, trips.length]);

  // Offer to ask about a destination that is not listed.
  useEffect(() => {
    if (!searchQuery || trips.length) return;
    setFormData((prev) => ({
      ...prev,
      package: prev.package || searchQuery,
      message:
        prev.message ||
        `Hi GoAventra, I searched for "${searchQuery}" but couldn't find it. Please suggest similar options and pricing.`,
    }));
  }, [searchQuery, trips.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // The fields stay filled so nothing is lost if WhatsApp did not open.
    send(inquiryMessage("New Package Inquiry from GoAventra Website", [
      ["Name", formData.name],
      ["Email", formData.email],
      ["Phone", formData.phone],
      ["Package", formData.package],
      ["Preferred Travel Date", formData.travelDate || "Flexible"],
      ["Travellers", formData.travelers],
      ["Custom Package / Destination", formData.customPackage],
      ["Message", formData.message],
    ]));
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    reset();
    if (e.target.name === "customPackage") {
      const nextCustomPackage = e.target.value;
      setFormData((prev) => ({
        ...prev,
        customPackage: nextCustomPackage,
        package:
          nextCustomPackage.trim().length > 0
            ? "Custom Package"
            : prev.package === "Custom Package"
              ? ""
              : prev.package,
      }));
      return;
    }

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="explorer">
      <section className="vista compact">
        <img sizes={HEADER_SIZES} srcSet={srcSetFor(mountains)} src={mountains} alt="Kashmir" {...{ fetchpriority: "high" }}/>
        <div className="wrap">
          <p className="kicker">The collection</p>
          <h1>Explore our <em>journeys</em></h1>
        </div>
      </section>
      {/* Packages Grid */}
      <section ref={packagesSectionRef} className="py-10 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TripFilters filters={filters} count={trips.length} onChange={changeFilters} onClear={clearFilters} />

          <h2 className="text-3xl md:text-4xl text-forest mb-8 text-center">
            {filters.region === "international" ? "International Packages" : filters.region === "domestic" ? "Domestic Travel Experiences" : "All journeys"}
          </h2>

          {trips.length === 0 ? (
            <div className="empty-state">
              <SearchX size={44} aria-hidden="true" />
              <h2>No packages found</h2>
              <p>
                {elsewhere > 0
                  ? `Nothing here, but ${elsewhere} ${elsewhere === 1 ? "trip matches" : "trips match"} across all destinations.`
                  : "Nothing matches these filters. Try removing one, or ask us about the trip you have in mind."}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                {elsewhere > 0 && (
                  <button type="button" onClick={() => changeFilters({ type: "all" })} className="inline-flex items-center bg-forest text-white px-6 py-3 rounded-full">
                    Show all matches
                  </button>
                )}
                <button type="button" onClick={clearFilters} className="inline-flex items-center border border-forest text-forest px-6 py-3 rounded-full hover:bg-forest hover:text-white transition-colors">
                  Clear filters
                </button>
                <button type="button" onClick={handleGoToInquiry} className="inline-flex items-center bg-cta text-ink px-6 py-3 rounded-full hover:bg-cta-hover transition-colors">
                  Continue to Inquiry
                  <Send className="ml-2 w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map(pkg => <TripCard key={pkg.id} pkg={pkg}/>)}
            </div>
          )}

          {/* Custom Package CTA */}
          <div className="mt-16 bg-forest rounded-2xl p-8 md:p-12 text-white text-center">
            <h2 className="text-3xl md:text-4xl mb-4">
              Looking for a Custom Package?
            </h2>
            <p className="text-xl text-gray-200 mb-8">
              We can create a personalized itinerary
              just for you! Contact us to discuss your
              dream vacation.
            </p>
            <a
              href="https://wa.me/917819812625"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-cta text-ink px-8 py-4 rounded-full text-lg hover:bg-cta-hover transition-colors"
            >
              Customize Your Package
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>
          </div>
        </div>
      </section>

      {/* Send Us a Message Section */}
      <section
        ref={inquirySectionRef}
        id="package-inquiry"
        className="pt-6 pb-16 md:pt-8 md:pb-20 bg-white"

      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl text-forest mb-4">
              Share Your Travel Requirements
            </h2>
            <p className="text-lg text-gray-600">
              Share your travel details and we will open
              WhatsApp with a ready-to-send inquiry.
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            onSubmit={handleSubmit}
            className="bg-gray-50 rounded-2xl p-8 md:p-10 shadow-lg"
          >
            <div className="mb-6 p-4 rounded-xl border border-cta/20 bg-cta/15 text-sm text-forest">
              Your information is used only to generate your WhatsApp inquiry message and is not stored.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label
                  htmlFor="name"
                  className="block text-gray-700 mb-2"
                >
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  autoComplete="name"
                  pattern={NAME_PATTERN}
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-gray-700 mb-2"
                >
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  autoComplete="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  placeholder="your.email@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label
                  htmlFor="phone"
                  className="block text-gray-700 mb-2"
                >
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  inputMode="tel"
                  autoComplete="tel"
                  pattern={PHONE_PATTERN}
                  title={PHONE_HINT}
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  placeholder="+91 XXXXXXXXXX"
                />
              </div>

              <div>
                <label
                  htmlFor="package"
                  className="block text-gray-700 mb-2"
                >
                  Package Interest
                </label>
                <select
                  id="package"
                  name="package"
                  value={formData.package}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all bg-white"
                >
                  {searchQuery &&
                    trips.length === 0 && (
                      <option value={searchQuery}>
                        Searched package: {searchQuery}
                      </option>
                    )}
                  <option value="">Select a package</option>
                  <option value="Custom Package">
                    Custom Package
                  </option>
                  <optgroup label="Domestic Packages">
                    {domesticPackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.title}>
                        {pkg.title}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="International Packages">
                    {internationalPackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.title}>
                        {pkg.title}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label
                  htmlFor="travelDate"
                  className="block text-gray-700 mb-2"
                >
                  Preferred Travel Date
                </label>
                <input
                  type="date"
                  min={todayISO()}
                  title="Availability is subject to confirmation"
                  id="travelDate"
                  name="travelDate"
                  value={formData.travelDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="travelers"
                  className="block text-gray-700 mb-2"
                >
                  Number of Travelers
                </label>
                <input
                  type="number"
                  max={99}
                  inputMode="numeric"
                  id="travelers"
                  name="travelers"
                  value={formData.travelers}
                  onChange={handleInputChange}
                  min={1}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  placeholder="e.g., 4"
                />
              </div>

              <div>
                <label
                  htmlFor="customPackage"
                  className="block text-gray-700 mb-2"
                >
                  Custom Package / Destination
                </label>
                <input
                  type="text"
                  id="customPackage"
                  name="customPackage"
                  value={formData.customPackage}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  placeholder="e.g., Bali, Thailand, Leh-Ladakh"
                />
              </div>
            </div>

            <div className="mb-6">
              <label
                htmlFor="message"
                className="block text-gray-700 mb-2"
              >
                Your Message *
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all resize-none"
                placeholder="Tell us about your travel plans, dates, number of people, or any special requirements..."
              />
            </div>

            {sentUrl && <HandoffNotice url={sentUrl} className="mb-6" />}

            <button
              type="submit"
              className="w-full bg-cta text-ink py-4 px-8 rounded-lg text-lg hover:bg-cta-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              Continue to WhatsApp
            </button>
          </motion.form>
        </div>
      </section>
    </div>
  );
}
