import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { kashmir as lake, srcSetFor } from "../lib/images";
import { ArrowRight, X } from "lucide-react";
import { domesticPackages, internationalPackages } from "../data/packages";
import { packageTitleToSlug } from "../data/packageRouting";
import { packageDetailsBySlug } from "../data/packageDetails";
import { upcomingDepartures } from "../data/departures";
import { NAME_PATTERN, PHONE_HINT, PHONE_PATTERN, inquiryMessage, todayISO, useHandoff } from "../lib/inquiry";
import { HandoffNotice } from "./HandoffNotice";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Pre-fill a package name */
  packageName?: string;
  /** Pre-fill a pickup point */
  pickup?: string;
  /** Pre-fill the number of people */
  travellers?: number;
}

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

export function InquiryModal({ isOpen, onClose, packageName = "", pickup = "", travellers }: InquiryModalProps) {
  const opener = useRef<HTMLElement | null>(null);
  const domesticPackageOptions = useMemo(
    () => Array.from(new Set(domesticPackages.map((pkg) => pkg.title))).sort((a, b) => a.localeCompare(b)),
    [],
  );
  const internationalPackageOptions = useMemo(
    () => Array.from(new Set(internationalPackages.map((pkg) => pkg.title))).sort((a, b) => a.localeCompare(b)),
    [],
  );

  const matchedPickup = useMemo(() => {
    if (!packageName) return "";
    const slug = packageTitleToSlug(packageName);
    return packageDetailsBySlug[slug]?.pickup ?? "";
  }, [packageName]);

  const [formData, setFormData] = useState<InquiryFormData>({
    name: "",
    phone: "",
    email: "",
    travelers: "2",
    packageName: packageName,
    pickupPoint: pickup || matchedPickup || "On Request",
    departureDate: "",
    specialRequests: "",
  });
  const { sentUrl, send, reset } = useHandoff();
  const [packageTypeError, setPackageTypeError] = useState("");

  const selectedPackagePickup = useMemo(() => {
    if (!formData.packageName || formData.packageName === "Custom Package") {
      return "On Request";
    }
    const slug = packageTitleToSlug(formData.packageName);
    return packageDetailsBySlug[slug]?.pickup ?? "";
  }, [formData.packageName]);

  const confirmed = formData.packageName ? upcomingDepartures(packageTitleToSlug(formData.packageName)) : [];

  const pickupOptions = useMemo(() => {
    if (!formData.packageName || formData.packageName === "Custom Package") {
      return ["On Request"];
    }
    const options = Array.from(
      new Set([selectedPackagePickup, pickup, matchedPickup].filter(Boolean)),
    );
    return options.length > 0 ? options : ["On Request"];
  }, [formData.packageName, selectedPackagePickup, pickup, matchedPickup]);

  useEffect(() => {
    if (!pickupOptions.includes(formData.pickupPoint)) {
      setFormData((prev) => ({ ...prev, pickupPoint: pickupOptions[0] ?? "On Request" }));
    }
  }, [pickupOptions, formData.pickupPoint]);

  // Take the latest values from the page each time the dialog opens.
  useEffect(() => {
    if (!isOpen) return;
    reset();
    setFormData((prev) => ({
      ...prev,
      packageName: packageName || prev.packageName,
      pickupPoint: pickup || matchedPickup || prev.pickupPoint,
      travelers: travellers ? String(travellers) : prev.travelers,
    }));
  }, [isOpen, packageName, pickup, matchedPickup, travellers, reset]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.packageName) {
      setPackageTypeError("Please select a package type.");
      document.getElementById("modal-inq-package")?.focus();
      return;
    }
    setPackageTypeError("");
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

  const handlePackageTypeChange = (nextPackage: string) => {
    const slug = packageTitleToSlug(nextPackage);
    const inferredPickup = packageDetailsBySlug[slug]?.pickup ?? "";
    setFormData((prev) => ({
      ...prev,
      packageName: nextPackage,
      departureDate: "",
      pickupPoint: nextPackage === "Custom Package" ? "On Request" : inferredPickup || prev.pickupPoint,
    }));
    setPackageTypeError("");
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="inquiry-shade"/>
        <Dialog.Content
          className="trip-inquiry"
          onOpenAutoFocus={() => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={event => {
            event.preventDefault();
            opener.current?.focus({ preventScroll: true });
          }}
        >
          <header>
            <img sizes="480px" srcSet={srcSetFor(lake)} src={lake} alt="" />
            <div>
              <p>GoAventra · Travel inquiry</p>
              <Dialog.Title>Plan your <em>journey</em></Dialog.Title>
            </div>
            <Dialog.Close aria-label="Close inquiry"><X size={20}/></Dialog.Close>
          </header>
          <form onSubmit={handleSubmit}>
            <div className="inquiry-fields">
              <Dialog.Description>Share your plans, then review your message in WhatsApp.</Dialog.Description>
              <div className="inquiry-pair">
                <div>
                  <label htmlFor="modal-inq-name" className="block text-gray-700 text-sm mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="modal-inq-name"
                    type="text"
                    required
                    autoComplete="name"
                    pattern={NAME_PATTERN}
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="modal-inq-phone" className="block text-gray-700 text-sm mb-1.5">
                    Phone *
                  </label>
                  <input
                    id="modal-inq-phone"
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    pattern={PHONE_PATTERN}
                    title={PHONE_HINT}
                    value={formData.phone}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="inquiry-pair">
                <div>
                  <label htmlFor="modal-inq-email" className="block text-gray-700 text-sm mb-1.5">
                    Email
                  </label>
                  <input
                    id="modal-inq-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="your@email.com (Optional)"
                  />
                </div>
                <div>
                  <label htmlFor="modal-inq-travelers" className="block text-gray-700 text-sm mb-1.5">
                    Number of People *
                  </label>
                  <input
                    type="number"
                    id="modal-inq-travelers"
                    required
                    min={1}
                    max={99}
                    inputMode="numeric"
                    value={formData.travelers}
                    onChange={(e) => setFormData((prev) => ({ ...prev, travelers: e.target.value }))}
                    placeholder="e.g., 4"
                  />
                </div>
              </div>

              <div className="inquiry-pair">
                <div>
                  <label htmlFor="modal-inq-package" className="block text-gray-700 text-sm mb-1.5">
                    Package Type *
                  </label>
                  <Select value={formData.packageName} onValueChange={handlePackageTypeChange}>
                    <SelectTrigger
                      id="modal-inq-package"
                      aria-invalid={Boolean(packageTypeError)}
                    >
                      <SelectValue placeholder="Select package" />
                    </SelectTrigger>
                    <SelectContent side="bottom" sideOffset={6} className="inquiry-options z-[80]" collisionPadding={12}>
                      <SelectItem value="Custom Package">Custom Package</SelectItem>
                      <SelectSeparator className="my-1 bg-gray-200" />
                      <SelectGroup>
                        <SelectLabel className="text-black font-bold text-base bg-gray-100 rounded-sm px-2 py-1.5 mt-1 mb-1">
                          Domestic Packages
                        </SelectLabel>
                        {domesticPackageOptions.map((pkg) => (
                          <SelectItem key={pkg} value={pkg}>
                            {pkg}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                      <SelectSeparator className="my-1 bg-gray-200" />
                      <SelectGroup>
                        <SelectLabel className="text-black font-bold text-base bg-gray-100 rounded-sm px-2 py-1.5 mt-1 mb-1">
                          International Packages
                        </SelectLabel>
                        {internationalPackageOptions.map((pkg) => (
                          <SelectItem key={pkg} value={pkg}>
                            {pkg}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {packageTypeError && (
                    <p role="alert" className="mt-1 text-xs text-red-600">{packageTypeError}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="modal-inq-pickup" className="block text-gray-700 text-sm mb-1.5">
                    Pickup Point
                  </label>
                  <select
                    id="modal-inq-pickup"
                    value={formData.pickupPoint}
                    onChange={(e) => setFormData((prev) => ({ ...prev, pickupPoint: e.target.value }))}
                  >
                    {pickupOptions.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="modal-inq-departure" className="block text-gray-700 text-sm mb-1.5">
                  Preferred Departure Date
                </label>
                {confirmed.length > 0 ? (
                  <select
                    id="modal-inq-departure"
                    value={formData.departureDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, departureDate: e.target.value }))}
                  >
                    <option value="">Flexible / another date</option>
                    {confirmed.map((date) => <option key={date} value={date}>{date}</option>)}
                  </select>
                ) : (
                  <input
                    id="modal-inq-departure"
                    type="date"
                    min={todayISO()}
                    aria-describedby="modal-inq-departure-note"
                    value={formData.departureDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, departureDate: e.target.value }))}
                  />
                )}
                <p id="modal-inq-departure-note" className="mt-1 text-xs text-gray-600">Availability is subject to confirmation.</p>
              </div>

              <div>
                <label htmlFor="modal-inq-special" className="block text-gray-700 text-sm mb-1.5">
                  Special Requests
                </label>
                <textarea
                  id="modal-inq-special"
                  rows={2}
                  value={formData.specialRequests}
                  onChange={(e) => setFormData((prev) => ({ ...prev, specialRequests: e.target.value }))}
                  placeholder="Any special requirements..."
                />
              </div>

              {sentUrl && <HandoffNotice url={sentUrl} />}
            </div>
            <div className="inquiry-send">
              <button type="submit">Continue to WhatsApp <ArrowRight size={18}/></button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
