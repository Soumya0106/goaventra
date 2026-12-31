import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { comparison, tripsFor, useList } from "../lib/saved";
import { stripPackageTitleSuffix } from "../data/packageRouting";
import "./booking.css";

export function CompareTray() {
  const ids = useList(comparison);
  const { pathname } = useLocation();
  if (!ids.length || pathname === "/compare") return null;

  return (
    <aside className="compare-tray" aria-label="Trip comparison">
      <p role="status"><strong>{ids.length} of {comparison.max}</strong> to compare</p>
      <ul>
        {tripsFor(ids).map((trip) => (
          <li key={trip.id}>
            <span>{stripPackageTitleSuffix(trip.title)}</span>
            <button type="button" onClick={() => comparison.remove(trip.id)}
              aria-label={`Remove ${stripPackageTitleSuffix(trip.title)} from comparison`}><X size={15} /></button>
          </li>
        ))}
      </ul>
      <Link to="/compare" className="compare-go">Compare</Link>
      <button type="button" className="compare-clear" onClick={comparison.clear}>Clear</button>
    </aside>
  );
}
