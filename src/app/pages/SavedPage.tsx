import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { TripCard } from "../components/TripCard";
import { tripsFor, useList, wishlist } from "../lib/saved";
import "../components/booking.css";

export function SavedPage() {
  const trips = tripsFor(useList(wishlist));

  return (
    <div className="explorer">
      <section className="wrap plain-page">
        <p className="kicker">Your shortlist</p>
        <h1>Saved trips</h1>
        <p className="plain-intro">Saved on this device and browser only. No account needed.</p>
        {trips.length === 0 ? (
          <div className="empty-state">
            <Heart size={40} aria-hidden="true" />
            <h2>Nothing saved yet</h2>
            <p>Tap the heart on any trip to keep it here.</p>
            <Link to="/packages">Explore packages</Link>
          </div>
        ) : (
          <>
            <p className="mb-6"><button type="button" className="text-button" onClick={wishlist.clear}>Remove all</button></p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => <TripCard key={trip.id} pkg={trip} />)}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
