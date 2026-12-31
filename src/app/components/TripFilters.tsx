import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { allPackages } from "../data/packages";
import { formatINR, pickupCity, sortOptions, type Filters, type Region } from "../lib/catalog";
import "./booking.css";

const categories = [...new Set<string>(allPackages.map((trip) => trip.category))].sort();
const pickups = [...new Set(allPackages.map(pickupCity).filter((city): city is string => city !== null))].sort();
const regions: Array<[Region, string]> = [["all", "All trips"], ["domestic", "Domestic"], ["international", "International"]];
/** Keeps a value from the URL selectable even when it is not one of the presets. */
const withCurrent = (values: number[], current: number) =>
  current && !values.includes(current) ? [...values, current].sort((a, b) => a - b) : values;

export type FilterPatch = Partial<Record<"search" | "type" | "days" | "budget" | "category" | "pickup" | "sort", string>>;

type Props = { filters: Filters; count: number; onChange: (patch: FilterPatch) => void; onClear: () => void };

function Fields({ filters, onChange }: Pick<Props, "filters" | "onChange">) {
  return (
    <>
      <label>Duration
        <select value={filters.days || ""} onChange={(e) => onChange({ days: e.target.value })}>
          <option value="">Any duration</option>
          {withCurrent([4, 5, 7, 10], filters.days).map((days) => <option key={days} value={days}>Up to {days} days</option>)}
        </select>
      </label>
      <label>Budget per person
        <select value={filters.budget || ""} onChange={(e) => onChange({ budget: e.target.value })}>
          <option value="">Any budget</option>
          {withCurrent([10000, 20000, 50000, 100000], filters.budget).map((value) => <option key={value} value={value}>Up to {formatINR(value)}</option>)}
        </select>
      </label>
      <label>Category
        <select value={filters.category} onChange={(e) => onChange({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label>Pickup city
        <select value={filters.pickup} onChange={(e) => onChange({ pickup: e.target.value })}>
          <option value="">Any city</option>
          {pickups.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
    </>
  );
}

export function TripFilters({ filters, count, onChange, onClear }: Props) {
  const [open, setOpen] = useState(false);
  const chips: Array<[string, FilterPatch]> = [];
  if (filters.q) chips.push([`“${filters.q}”`, { search: "" }]);
  if (filters.days) chips.push([`Up to ${filters.days} days`, { days: "" }]);
  if (filters.budget) chips.push([`Up to ${formatINR(filters.budget)}`, { budget: "" }]);
  if (filters.category) chips.push([filters.category, { category: "" }]);
  if (filters.pickup) chips.push([`Pickup: ${filters.pickup}`, { pickup: "" }]);
  const drawerCount = chips.length - (filters.q ? 1 : 0);
  const trips = `${count} ${count === 1 ? "trip" : "trips"}`;

  return (
    <div className="finder-bar">
      <div className="region-tabs" role="group" aria-label="Where to">
        {regions.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={filters.region === value} onClick={() => onChange({ type: value })}>{label}</button>
        ))}
      </div>

      <div className="finder-row">
        <label className="finder-search">
          <span className="sr-only">Search destination or package</span>
          <Search size={18} aria-hidden="true" />
          <input type="search" value={filters.q} placeholder="Destination" onChange={(e) => onChange({ search: e.target.value })} />
        </label>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="drawer-toggle">
            <SlidersHorizontal size={18} aria-hidden="true" /> Filters{drawerCount > 0 && ` (${drawerCount})`}
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="drawer-shade" />
            <Dialog.Content className="filter-drawer" aria-describedby={undefined}>
              <header>
                <Dialog.Title>Filter trips</Dialog.Title>
                <Dialog.Close aria-label="Close filters"><X size={20} /></Dialog.Close>
              </header>
              <div className="drawer-fields"><Fields filters={filters} onChange={onChange} /></div>
              <footer>
                <button type="button" onClick={onClear}>Clear all</button>
                <Dialog.Close className="drawer-show">Show {trips}</Dialog.Close>
              </footer>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <div className="finder-fields"><Fields filters={filters} onChange={onChange} /></div>
        <label className="finder-sort">Sort by
          <select value={filters.sort} onChange={(e) => onChange({ sort: e.target.value })}>
            {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      <div className="finder-status">
        <p role="status"><strong>{trips}</strong></p>
        {chips.map(([label, patch]) => (
          <button key={label} type="button" className="chip" onClick={() => onChange(patch)} aria-label={`Remove filter ${label}`}>
            {label} <X size={14} aria-hidden="true" />
          </button>
        ))}
        {chips.length > 0 && <button type="button" className="clear-all" onClick={onClear}>Clear all</button>}
      </div>
    </div>
  );
}
