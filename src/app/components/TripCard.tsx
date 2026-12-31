import { Link } from "react-router-dom";
import { useRef } from "react";
import { useInView } from "motion/react";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { ImageWithFallback } from "./media/ImageWithFallback";
import { CompareButton, SaveButton } from "./TripActions";
import { packageToDetailsPath, stripPackageTitleSuffix } from "../data/packageRouting";
import { formatINR, isRouteHub, perPerson, priceVaries, startingPrice, type Trip } from "../lib/catalog";

export function TripCard({ pkg }: { pkg: Trip }) {
  const card = useRef<HTMLAnchorElement>(null);
  const visible = useInView(card, { once: true, amount: 0.06 });
  const from = startingPrice(pkg);
  const solo = perPerson(pkg, 1);

  return (
    <div className="trip-slot">
      <Link ref={card} data-visible={visible} className="trip" to={packageToDetailsPath(pkg)}>
        <div className="cover">
          <ImageWithFallback src={pkg.image} alt="" />
          {!isRouteHub(pkg) && <span><Clock3 size={14}/>{pkg.duration}</span>}
        </div>
        <div className="copy">
          <p className="kicker">{pkg.location}</p>
          <h3>{stripPackageTitleSuffix(pkg.title)}</h3>
          <p>{pkg.description}</p>
        </div>
        <div className="fare">
          {isRouteHub(pkg) || from === null ? "See routes" : (
            <span>
              From <b>{formatINR(from)}</b> / person
              {priceVaries(pkg) && solo !== null && <small>{formatINR(solo)} for 1 traveller</small>}
            </span>
          )}
          <strong>View trip <ArrowUpRight size={17}/></strong>
        </div>
      </Link>
      {/* Siblings of the link: buttons must not sit inside an anchor. */}
      <div className="trip-actions">
        <SaveButton trip={pkg} />
        <CompareButton trip={pkg} />
      </div>
    </div>
  );
}
