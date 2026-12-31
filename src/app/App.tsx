import { Suspense, lazy, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ContactDock } from "./components/ContactDock";
import { CompareTray } from "./components/CompareTray";
import { RouteSeo } from "./components/RouteSeo";
import { AnalyticsConsent } from "./components/AnalyticsConsent";
import { PageLoader, RouteErrorBoundary } from "./components/RouteStates";
import { HomePage } from "./pages/HomePage";

const PackagesPage = lazy(() =>
  import("./pages/PackagesPage").then((module) => ({
    default: module.PackagesPage,
  })),
);
const PackageDetailsPage = lazy(() =>
  import("./pages/PackageDetailsPage").then((module) => ({
    default: module.PackageDetailsPage,
  })),
);
const CharDhamPage = lazy(() =>
  import("./pages/CharDhamPage").then((module) => ({
    default: module.CharDhamPage,
  })),
);
const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((module) => ({
    default: module.AboutPage,
  })),
);
const GalleryPage = lazy(() =>
  import("./pages/GalleryPage").then((module) => ({
    default: module.GalleryPage,
  })),
);
const ContactPage = lazy(() =>
  import("./pages/ContactPage").then((module) => ({
    default: module.ContactPage,
  })),
);
const InquiryPage = lazy(() =>
  import("./pages/InquiryPage").then((module) => ({
    default: module.InquiryPage,
  })),
);
const CancellationPolicyPage = lazy(() =>
  import("./pages/CancellationPolicyPage").then((module) => ({
    default: module.CancellationPolicyPage,
  })),
);
const TermsPage = lazy(() =>
  import("./pages/TermsPage").then((module) => ({
    default: module.TermsPage,
  })),
);
const SavedPage = lazy(() =>
  import("./pages/SavedPage").then((module) => ({
    default: module.SavedPage,
  })),
);
const ComparePage = lazy(() =>
  import("./pages/ComparePage").then((module) => ({
    default: module.ComparePage,
  })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((module) => ({
    default: module.NotFoundPage,
  })),
);

function ScrollToTop() {
  const { pathname } = useLocation();

  // Only on a new page: filtering on /packages changes the query string and must not jump.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <RouteSeo />
      <AnalyticsConsent />
      <div className="min-h-screen flex flex-col w-full">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar />
        {/* Spacer for fixed navbar */}
        <div className="h-16 md:h-20" />
        <main id="main-content" tabIndex={-1} className="flex-1 w-full min-w-0 outline-none">
          <RouteErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/packages"
                element={<PackagesPage />}
              />
              {/* The helicopter trip's address used to name the 2026 season. */}
              <Route
                path="/packages/chardham-yatra-by-helicopter-may-june-2026"
                element={<Navigate to="/packages/chardham-yatra-by-helicopter" replace />}
              />
              <Route
                path="/packages/:slug"
                element={<PackageDetailsPage />}
              />
              <Route
                path="/chardham-yatra"
                element={<CharDhamPage />}
              />
              <Route path="/saved" element={<SavedPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/inquiry" element={<InquiryPage />} />
              <Route
                path="/cancellation-policy"
                element={<CancellationPolicyPage />}
              />
              <Route
                path="/terms-and-conditions"
                element={<TermsPage />}
              />
              <Route
                path="/location/:slug"
                element={<Navigate to="/" replace />}
              />
              <Route
                path="/profile/*"
                element={<Navigate to="/" replace />}
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          </RouteErrorBoundary>
        </main>
        <Footer />
        <CompareTray />
        <ContactDock />
      </div>
    </Router>
  );
}
