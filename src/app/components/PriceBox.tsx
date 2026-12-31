import { useState } from "react";
import { Minus, Plus, Users } from "lucide-react";
import { MAX_TIER, formatINR, isBrochureOnly, perPerson, priceVaries, rupees, type Trip } from "../lib/catalog";

export const MAX_TRAVELLERS = 99;
export const clampTravellers = (value: number) => Math.min(MAX_TRAVELLERS, Math.max(1, Math.floor(value) || 1));

type Props = { trip: Trip; travellers: number; onChange: (next: number) => void };

export function PriceBox({ trip, travellers, onChange }: Props) {
  // While the field is being edited it may be empty; the price keeps using a valid number.
  const [draft, setDraft] = useState<string | null>(null);
  const each = perPerson(trip, travellers);
  const startingOnly = isBrochureOnly(trip);
  const set = (next: number) => {
    setDraft(null);
    onChange(clampTravellers(next));
  };
  // A struck-through price is only comparable with the listed base price.
  const was = each !== null && each === rupees(trip.price) && (rupees(trip.originalPrice) ?? 0) > each
    ? rupees(trip.originalPrice)
    : null;

  return (
    <>
      <p className="price-caption">{startingOnly ? "Starting price per person" : "Price per person"}{priceVaries(trip) && ` for ${travellers} ${travellers === 1 ? "traveller" : "travellers"}`}</p>
      {was !== null && <p className="price-was"><span className="sr-only">Previously </span><s>{formatINR(was)}</s></p>}
      <p className="price-each">{each === null ? "On request" : formatINR(each)}</p>

      <div className="stepper">
        <label htmlFor="travellers"><Users size={17} aria-hidden="true" /> Travellers</label>
        <button type="button" onClick={() => set(travellers - 1)} disabled={travellers <= 1} aria-label="One traveller fewer"><Minus size={17} /></button>
        <input id="travellers" type="text" inputMode="numeric" autoComplete="off" value={draft ?? travellers}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, "").slice(0, 2);
            setDraft(digits);
            if (Number(digits) >= 1) onChange(clampTravellers(Number(digits)));
          }}
          onBlur={() => setDraft(null)} />
        <button type="button" onClick={() => set(travellers + 1)} disabled={travellers >= MAX_TRAVELLERS} aria-label="One traveller more"><Plus size={17} /></button>
      </div>

      {each !== null && (
        <p className="price-total" role="status">
          Estimated total{startingOnly && " from"} <strong>{formatINR(each * travellers)}</strong>
          <small>{travellers} × {formatINR(each)}</small>
        </p>
      )}
      {travellers > MAX_TIER && priceVaries(trip) && (
        <p className="price-note">Groups over {MAX_TIER} are estimated at the {MAX_TIER}-traveller rate. Please confirm the price for your group.</p>
      )}
      {startingOnly
        ? <p className="price-note">The final quote depends on your dates, group size and hotels.</p>
        : <p className="price-note">Listed group size: {trip.groupSize}.</p>}

      {priceVaries(trip) && (
        <details className="price-tiers">
          <summary>Price by group size</summary>
          <table>
            <thead><tr><th scope="col">Travellers</th><th scope="col">Per person</th></tr></thead>
            <tbody>
              {Array.from({ length: MAX_TIER }, (_, index) => index + 1).map((size) => {
                const price = perPerson(trip, size);
                return (
                  <tr key={size} aria-current={size === Math.min(travellers, MAX_TIER) || undefined}>
                    <td>{size === MAX_TIER ? `${size} or more` : size}</td>
                    <td>{price === null ? "On request" : formatINR(price)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
      )}
    </>
  );
}
