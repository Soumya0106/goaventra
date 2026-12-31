import { Component, type ReactNode } from "react";
import "./RouteStates.css";

/** Shown while a route's code is loading. Mirrors the hero-plus-cards layout. */
export function PageLoader() {
  return (
    <div className="page-loader" role="status">
      <span className="sr-only">Loading page…</span>
      <div className="loader-hero" />
      <div className="loader-cards" aria-hidden="true">
        {[0, 1, 2].map((card) => (
          <div key={card}><i /><b /><b /></div>
        ))}
      </div>
    </div>
  );
}

/** A route chunk can fail to download on a poor connection; offer a way back. */
export class RouteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="route-error" role="alert">
        <h1>This page didn’t load</h1>
        <p>Check your connection and try again.</p>
        <button type="button" onClick={() => window.location.reload()}>Try again</button>
        <a href="/">Back to home</a>
      </div>
    );
  }
}
