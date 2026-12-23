import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./lib/ui-generation.css";
import "./lib/text-image-generation.css";
import "./index.css";
import App from "./App.tsx";
import { ClerkWithRouter } from "./components/ClerkWithRouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { Toaster } from "react-hot-toast";

const queryClient = new QueryClient();

// Sessions from before Clerk kept a token and a username here. Nothing reads
// them any more; this can go once old browsers have opened the app again.
function removeOldSession() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("braindock-username");
  } catch {
    // Storage can be blocked; there is nothing to tidy then.
  }
}

removeOldSession();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ClerkWithRouter>
          <App />
        </ClerkWithRouter>
        <Toaster />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
