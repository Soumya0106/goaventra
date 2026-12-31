import { useSyncExternalStore } from "react";
import { allPackages } from "../data/packages";
import { track } from "./analytics";

/** Wishlist and comparison. Only package ids are stored, never personal details. */
const known = new Set<number>(allPackages.map((trip) => trip.id));

function createList(key: string, max: number, event: string) {
  const clean = (raw: string | null): number[] => {
    try {
      const value: unknown = JSON.parse(raw ?? "[]");
      // Ids of packages that no longer exist are dropped.
      return Array.isArray(value) ? [...new Set(value.filter((id): id is number => known.has(id)))].slice(0, max) : [];
    } catch {
      return [];
    }
  };

  let ids: number[] = [];
  try {
    ids = clean(localStorage.getItem(key));
  } catch {
    // Storage is blocked: the list still works until the page is closed.
  }

  const listeners = new Set<() => void>();
  const publish = (next: number[]) => {
    ids = next;
    listeners.forEach((listener) => listener());
  };
  const write = (next: number[]) => {
    publish(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Same as above.
    }
  };
  window.addEventListener("storage", (event) => event.key === key && publish(clean(event.newValue)));

  return {
    max,
    get: () => ids,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    toggle(id: number) {
      if (ids.includes(id)) {
        write(ids.filter((item) => item !== id));
        track(`${event}_remove`, { item_id: id });
      } else if (ids.length < max && known.has(id)) {
        write([...ids, id]);
        track(`${event}_add`, { item_id: id });
      }
    },
    remove: (id: number) => write(ids.filter((item) => item !== id)),
    clear: () => write([]),
  };
}

export const wishlist = createList("goaventra.saved", 100, "wishlist");
export const comparison = createList("goaventra.compare", 3, "compare");

export type TripList = ReturnType<typeof createList>;
export const useList = (list: TripList) => useSyncExternalStore(list.subscribe, list.get);
export const tripsFor = (ids: number[]) => ids.flatMap((id) => allPackages.filter((trip) => trip.id === id));
