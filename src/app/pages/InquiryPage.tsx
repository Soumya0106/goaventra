import { ExplorerPage } from "../components/ExplorerPage";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { allPackages } from "../data/packages";
import { packageTitleToSlug } from "../data/packageRouting";
import { packageDetailsBySlug } from "../data/packageDetails";
import { HandoffNotice } from "../components/HandoffNotice";
import { NAME_PATTERN, PHONE_HINT, PHONE_PATTERN, inquiryMessage, todayISO, useHandoff } from "../lib/inquiry";

type InquiryFormData = {
  name: string;
  phone: string;
  email: string;
  travelers: string;
  packageName: string;
  pickupPoint: string;
  departureDate: string;
  specialRequests: string;
};

export function InquiryPage() {
  const [searchParams] = useSearchParams();
  const prefilledPackage = searchParams.get("package") ?? "";
  const prefilledPickup = searchParams.get("pickup") ?? "";

  const packageOptions = useMemo(
    () => Array.from(new Set(allPackages.map((pkg) => pkg.title))).sort((a, b) => a.localeCompare(b)),
    [],
  );

  const matchedPickup = useMemo(() => {
    if (!prefilledPackage) {
      return "";
    }
    const slug = packageTitleToSlug(prefilledPackage);
    return packageDetailsBySlug[slug]?.pickup ?? "";
  }, [prefilledPackage]);

  const [formData, setFormData] = useState<InquiryFormData>({
    name: "",
    phone: "",
    email: "",
    travelers: "2",
    packageName: prefilledPackage,
    pickupPoint: prefilledPickup || matchedPickup || "On Request",
    departureDate: "",
    specialRequests: "",
  });

  const selectedPackagePickup = useMemo(() => {
    if (!formData.packageName) {
      return "";
    }
    const slug = packageTitleToSlug(formData.packageName);
    return packageDetailsBySlug[slug]?.pickup ?? "";
  }, [formData.packageName]);

  const pickupOptions = useMemo(() => {
    const options = Array.from(
      new Set([selectedPackagePickup, prefilledPickup, matchedPickup].filter(Boolean)),
    );
    return options.length > 0 ? options : ["On Request"];
  }, [selectedPackagePickup, prefilledPickup, matchedPickup]);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      packageName: prefilledPackage || prev.packageName,
      pickupPoint: prefilledPickup || matchedPickup || prev.pickupPoint,
    }));
  }, [prefilledPackage, prefilledPickup, matchedPickup]);

  useEffect(() => {
    if (!pickupOptions.includes(formData.pickupPoint)) {
      setFormData((prev) => ({ ...prev, pickupPoint: pickupOptions[0] ?? "On Request" }));
    }
  }, [pickupOptions, formData.pickupPoint]);

  const { sentUrl, send } = useHandoff();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send(inquiryMessage("Package Inquiry from GoAventra Website", [
      ["Name", formData.name],
      ["Phone", formData.phone],
      ["Email", formData.email],
      ["Number of People", formData.travelers],
      ["Package", formData.packageName],
      ["Pickup Point", formData.pickupPoint],
      ["Preferred Departure Date", formData.departureDate || "Flexible"],
      ["Special Requests", formData.specialRequests],
    ]));
  };

  return (
    <ExplorerPage variant="inquiry" photo="lake" label="Trip planning"
      title="Plan your" accent="journey" intro="Share your travel details and we’ll get in touch on WhatsApp.">
      <div className="wrap request">
        <div className="paper">
          <p className="kicker">Booking inquiry</p>
          <h2 className="mb-7">Your travel details</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="inq-name" className="block text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  autoComplete="name"
                  pattern={NAME_PATTERN}
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="inq-phone" className="block text-gray-700 mb-2">
                  Phone *
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  pattern={PHONE_PATTERN}
                  title={PHONE_HINT}
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="inq-email" className="block text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  id="inq-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label htmlFor="inq-travelers" className="block text-gray-700 mb-2">
                  Number of People *
                </label>
                <input
                  id="inq-travelers"
                  type="number"
                  required
                  min={1}
                  max={99}
                  inputMode="numeric"
                  value={formData.travelers}
                  onChange={(e) => setFormData((prev) => ({ ...prev, travelers: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
                  placeholder="e.g., 4"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="inq-package" className="block text-gray-700 mb-2">
                  Package Type *
                </label>
                <select
                  id="inq-package"
                  required
                  value={formData.packageName}
                  onChange={(e) => {
                    const nextPackage = e.target.value;
                    const slug = packageTitleToSlug(nextPackage);
                    const inferredPickup = packageDetailsBySlug[slug]?.pickup ?? "";
                    setFormData((prev) => ({
                      ...prev,
                      packageName: nextPackage,
                      pickupPoint: inferredPickup || "On Request",
                    }));
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
                >
                  <option value="">Select package</option>
                  {packageOptions.map((pkg) => (
                    <option key={pkg} value={pkg}>
                      {pkg}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="inq-pickup" className="block text-gray-700 mb-2">
                  Pickup Point
                </label>
                <select
                  id="inq-pickup"
                  value={formData.pickupPoint}
                  onChange={(e) => setFormData((prev) => ({ ...prev, pickupPoint: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
                >
                  {pickupOptions.map((pickup) => (
                    <option key={pickup} value={pickup}>
                      {pickup}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="inq-departure" className="block text-gray-700 mb-2">
                Preferred Departure Date
              </label>
              <input
                id="inq-departure"
                type="date"
                min={todayISO()}
                aria-describedby="inq-departure-note"
                value={formData.departureDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, departureDate: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
              />
              <p id="inq-departure-note" className="mt-1 text-sm text-gray-600">Availability is subject to confirmation.</p>
            </div>

            <div>
              <label htmlFor="inq-special" className="block text-gray-700 mb-2">
                Special Requests
              </label>
              <textarea
                id="inq-special"
                rows={4}
                value={formData.specialRequests}
                onChange={(e) => setFormData((prev) => ({ ...prev, specialRequests: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none"
                placeholder="Any special requirements..."
              />
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="submit"
                className="px-10 h-14 rounded-full bg-cta text-ink hover:bg-cta-hover transition-colors inline-flex items-center justify-center"
              >
                Continue to WhatsApp
                <ArrowRight className="ml-2 w-5 h-5" />
              </button>
            </div>
            {sentUrl && <HandoffNotice url={sentUrl} />}
          </form>
        </div>
      </div>
    </ExplorerPage>
  );
}
