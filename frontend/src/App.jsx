import AppFooter from "./components/AppFooter";
import AppHeader from "./components/AppHeader";
import ContactBand from "./components/ContactBand";
import { useRoute } from "./hooks/useRoute";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import OptionsPage from "./pages/OptionsPage";
import PlanResultsPage from "./pages/PlanResultsPage";
import PlannerPage from "./pages/PlannerPage";
import PreferencesPage from "./pages/PreferencesPage";
import ResortPage from "./pages/ResortPage";
import ScanPage from "./pages/ScanPage";

function renderPage(pathname) {
  if (pathname === "/") return <HomePage />;
  if (pathname === "/scan") return <ScanPage />;
  if (pathname === "/options") return <OptionsPage />;
  if (pathname === "/preferences") return <PreferencesPage />;
  if (pathname === "/planner") return <PlannerPage />;
  if (pathname === "/planner/results") return <PlanResultsPage />;

  if (pathname.startsWith("/r/")) {
    const slug = pathname.slice(3);
    return slug ? <ResortPage slug={slug} /> : <NotFoundPage />;
  }

  return <NotFoundPage />;
}

export default function App() {
  const route = useRoute();
  const pathname = route.split("?")[0].replace(/\/$/, "") || "/";

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-shell__main">{renderPage(pathname)}</main>
      <ContactBand />
      <AppFooter />
    </div>
  );
}
