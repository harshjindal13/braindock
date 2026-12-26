import { lazy, Suspense } from "react";
import { Agentation } from "agentation";
import { Route, Routes, useLocation } from "react-router";
import { Dashboard } from "./pages/Dashboard";
import { RequireAuth } from "./components/RequireAuth";
import { Signup } from "./pages/Signup";
import { Signin } from "./pages/Signin";
import { Landing } from "./pages/Landing";
import { Privacy } from "./pages/Privacy";
import { Terms } from "./pages/Terms";
import { NotFound } from "./pages/NotFound";

const SharedBrain = lazy(() =>
  import("./pages/SharedBrain").then(({ SharedBrain }) => ({
    default: SharedBrain,
  })),
);

/* The pages listed in public/sitemap.xml. Each names itself as the canonical
   address. The tag can't live in index.html, which every route shares. */
const SITE_URL = "https://braindock.harshjindal.dev";
const PUBLIC_PAGES = ["/", "/signup", "/privacy", "/terms"];

function App() {
  const path = useLocation().pathname.replace(/(.)\/+$/, "$1");

  return (
    <>
      {PUBLIC_PAGES.includes(path) && (
        <link rel="canonical" href={SITE_URL + path} />
      )}
      {import.meta.env.DEV && <Agentation />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route
          path="/share/:shareLink"
          element={
            <Suspense
              fallback={
                <main className="app-shell text-text-secondary min-h-screen px-4 py-8 text-center sm:px-7 sm:py-12">
                  Loading shared library…
                </main>
              }
            >
              <SharedBrain />
            </Suspense>
          }
        />
        {/* Clerk keeps its steps in sub-paths (/signin/factor-one and the like),
            so these routes take a wildcard to stay on the same page. */}
        <Route path="/signup/*" element={<Signup />} />
        <Route path="/signin/*" element={<Signin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
