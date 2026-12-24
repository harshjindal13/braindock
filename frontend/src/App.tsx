import { lazy, Suspense } from "react";
import { Agentation } from "agentation";
import { Route, Routes } from "react-router";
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

function App() {
  return (
    <>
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
