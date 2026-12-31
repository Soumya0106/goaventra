import { useState } from "react";
import { Download } from "lucide-react";
import type { Trip } from "../lib/catalog";
import { track } from "../lib/analytics";

export function ItineraryButton({ trip, travellers }: { trip: Trip; travellers?: number }) {
  const [state, setState] = useState<"idle" | "working" | "failed">("idle");

  const download = async () => {
    setState("working");
    try {
      // The PDF library is only fetched when someone asks for a PDF.
      const { downloadItinerary } = await import("../lib/itineraryPdf");
      await downloadItinerary(trip, travellers);
      track("pdf_download", { item_id: trip.id });
      setState("idle");
    } catch (error) {
      console.error("Itinerary PDF failed", error);
      setState("failed");
    }
  };

  return (
    <>
      <button type="button" className="detail-button secondary" onClick={download} disabled={state === "working"}>
        <Download size={18} aria-hidden="true" /> {state === "working" ? "Preparing PDF…" : "Download itinerary (PDF)"}
      </button>
      {state === "failed" && (
        <p role="alert" className="text-sm text-red-700">The PDF could not be created. Please try again or ask us on WhatsApp.</p>
      )}
    </>
  );
}
