import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Scale } from "lucide-react";
import { ImageWithFallback } from "../components/media/ImageWithFallback";
import { packageToDetailsPath, stripPackageTitleSuffix } from "../data/packageRouting";
import { formatINR, perPerson, priceVaries, startingPrice, type Trip } from "../lib/catalog";
import { comparison, tripsFor, useList } from "../lib/saved";
import { tripFacts } from "../lib/tripFacts";
import "../components/booking.css";

const list = (items: string[]) => (items.length === 1 ? items[0] : <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>);

function price(trip: Trip) {
  const from = startingPrice(trip);
  if (from === null) return "On request";
  const solo = perPerson(trip, 1);
  return (
    <>
      <strong>{formatINR(from)}</strong> per person
      {priceVaries(trip) && solo !== null && <small>{formatINR(solo)} for 1 traveller</small>}
    </>
  );
}

const rows: Array<[string, (trip: Trip, facts: ReturnType<typeof tripFacts>) => ReactNode]> = [
  ["Destination", (trip) => trip.location],
  ["Duration", (trip) => trip.duration],
  ["Starting price", price],
  ["Group size", (trip) => trip.groupSize],
  ["Pickup", (_, facts) => facts.pickup],
  ["Transport", (_, facts) => list(facts.transport)],
  ["Meals", (_, facts) => list(facts.meals)],
  ["Accommodation", (_, facts) => list(facts.stay)],
  ["Highlights", (_, facts) => list(facts.highlights)],
  ["Inclusions", (_, facts) => list(facts.inclusions)],
  ["Exclusions", (_, facts) => list(facts.exclusions)],
];

export function ComparePage() {
  const trips = tripsFor(useList(comparison));
  const columns = trips.map((trip) => ({ trip, facts: tripFacts(trip) }));

  return (
    <div className="explorer">
      <section className="wrap plain-page">
        <p className="kicker">Side by side</p>
        <h1>Compare trips</h1>
        {trips.length === 0 ? (
          <div className="empty-state">
            <Scale size={40} aria-hidden="true" />
            <h2>No trips selected</h2>
            <p>Choose up to three trips with the compare button on any card.</p>
            <Link to="/packages">Explore packages</Link>
          </div>
        ) : (
          <>
            <p className="plain-intro">
              {trips.length < 2 ? "Add at least one more trip to compare. " : "Swipe or scroll sideways to see every column. "}
              <Link to="/packages">Add trips</Link> · <button type="button" className="text-button" onClick={comparison.clear}>Clear comparison</button>
            </p>
            <div className="compare-scroll" role="region" aria-label="Comparison table" tabIndex={0}>
              <table style={{ ["--columns" as string]: trips.length }}>
                <thead>
                  <tr>
                    <th scope="col"><span className="sr-only">Detail</span></th>
                    {columns.map(({ trip }) => (
                      <th key={trip.id} scope="col">
                        <ImageWithFallback src={trip.image} alt="" sizes="320px" />
                        <Link to={packageToDetailsPath(trip)}>{stripPackageTitleSuffix(trip.title)}</Link>
                        <button type="button" className="text-button" onClick={() => comparison.remove(trip.id)}
                          aria-label={`Remove ${stripPackageTitleSuffix(trip.title)}`}>Remove</button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([label, cell]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {columns.map(({ trip, facts }) => <td key={trip.id}>{cell(trip, facts)}</td>)}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Enquire</th>
                    {columns.map(({ trip }) => (
                      <td key={trip.id}>
                        <Link className="compare-enquire" to={`/inquiry?package=${encodeURIComponent(trip.title)}`}>Enquire now</Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
