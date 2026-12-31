import { Heart, Scale } from "lucide-react";
import { isRouteHub, type Trip } from "../lib/catalog";
import { comparison, useList, wishlist } from "../lib/saved";
import { stripPackageTitleSuffix } from "../data/packageRouting";
import "./booking.css";

export function SaveButton({ trip, showLabel = false }: { trip: Trip; showLabel?: boolean }) {
  const saved = useList(wishlist).includes(trip.id);
  return (
    <button type="button" className="trip-action" aria-pressed={saved} onClick={() => wishlist.toggle(trip.id)}
      aria-label={`Save ${stripPackageTitleSuffix(trip.title)}`} title={saved ? "Remove from saved" : "Save this trip"}>
      <Heart size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
      {showLabel && <span aria-hidden="true">{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}

export function CompareButton({ trip, showLabel = false }: { trip: Trip; showLabel?: boolean }) {
  const ids = useList(comparison);
  if (isRouteHub(trip)) return null;
  const chosen = ids.includes(trip.id);
  const full = !chosen && ids.length >= comparison.max;
  const hint = chosen ? "Remove from comparison" : full ? "You can compare up to 3 trips" : "Add to comparison";
  return (
    <button type="button" className="trip-action" aria-pressed={chosen} aria-disabled={full || undefined}
      onClick={() => comparison.toggle(trip.id)} title={hint}
      aria-label={`Compare ${stripPackageTitleSuffix(trip.title)}${full ? " (3 already selected)" : ""}`}>
      <Scale size={18} aria-hidden="true" />
      {showLabel && <span aria-hidden="true">{chosen ? "Comparing" : "Compare"}</span>}
    </button>
  );
}
