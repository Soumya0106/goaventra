import { Suspense, lazy, useState, type ComponentProps } from "react";
import type { InquiryModal } from "./InquiryModal";
import { whatsappUrl } from "../lib/whatsapp";

type Props = ComponentProps<typeof InquiryModal>;

/** Shown if the form's code cannot be downloaded, for example on a lost connection. */
function Unavailable({ isOpen, onClose }: Props) {
  if (!isOpen) return null;
  return (
    <div role="alert" className="fixed inset-x-4 bottom-4 z-[1200] mx-auto max-w-sm rounded-2xl border border-gray-200 bg-white p-5 shadow-xl">
      <p className="mb-3">The enquiry form could not load. Please check your connection, or message us directly.</p>
      <div className="flex items-center gap-4">
        <a className="font-semibold underline" href={whatsappUrl("Hi GoAventra, I would like to plan a trip.")} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
        <button type="button" className="min-h-11 px-2 underline" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

const Modal = lazy(() =>
  import("./InquiryModal").then(
    (module) => ({ default: module.InquiryModal }),
    () => ({ default: Unavailable as typeof InquiryModal }),
  ),
);

/** Downloads the enquiry form the first time someone opens it. */
export function LazyInquiryModal(props: Props) {
  const [wanted, setWanted] = useState(false);
  if (props.isOpen && !wanted) setWanted(true);
  return wanted ? <Suspense fallback={null}><Modal {...props} /></Suspense> : null;
}
