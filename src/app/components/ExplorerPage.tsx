import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { kashmir as lake, kedarnath as temple, badrinath, HEADER_SIZES, srcSetFor } from "../lib/images";
import "./explorer-pages.css";

const photos = { lake, temple, badrinath };

type PageProps = {
  photo: keyof typeof photos;
  label: string;
  title: string;
  accent: string;
  intro?: string;
  actions?: ReactNode;
  children?: ReactNode;
  variant?: string;
};

export function ExplorerPage({ photo, label, title, accent, intro, actions, children, variant = "" }: PageProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className={`explorer journal ${variant}`}>
        <header className="vista compact">
          <img sizes={HEADER_SIZES} srcSet={srcSetFor(photos[photo])} src={photos[photo]} alt="" {...{ fetchpriority: "high" }} />
          <div className="wrap">
            <p className="kicker">{label}</p>
            <h1>{title} <em>{accent}</em></h1>
            {intro && <p className="intro">{intro}</p>}
            {actions && <div className="actions">{actions}</div>}
          </div>
        </header>
        {children}
      </div>
    </MotionConfig>
  );
}

export function MissingPage({ trip = false }: { trip?: boolean }) {
  return (
    <ExplorerPage variant="missing" photo="lake" label="404 · GoAventra"
      title={trip ? "Package" : "Page"} accent="not found"
      intro={trip ? "This itinerary is unavailable. Browse the current collection to find another trip." : "We couldn’t find the page at this address."}
      actions={<>
        <Link to={trip ? "/packages" : "/"}>{trip ? "Browse packages" : "Go home"} <ArrowRight size={17}/></Link>
        <button onClick={() => window.history.back()}><ArrowLeft size={17}/> Go back</button>
      </>}
    />
  );
}
