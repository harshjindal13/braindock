import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { ClerkProvider, useAuth } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { clerkAppearance } from "../lib/clerkAppearance";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
if (!publishableKey) {
  throw new Error(
    "VITE_CLERK_PUBLISHABLE_KEY is missing. Add it to frontend/.env (Clerk Dashboard, API keys).",
  );
}

/**
 * Drops every cached query when the signed-in person signs out or changes, by
 * whatever route: the Log out button, a token the server rejected, or the
 * session ending somewhere else (another tab, revoked in the Clerk Dashboard,
 * account deleted). Only the Log out button used to clear the cache, so after
 * any of the others the next person to sign in here saw the previous library
 * until the request for their own came back.
 */
function ClearCacheWhenUserChanges() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  // undefined while Clerk loads, null when signed out, the user id otherwise.
  const previous = useRef(userId);

  useEffect(() => {
    if (previous.current && previous.current !== userId) queryClient.clear();
    previous.current = userId;
  }, [userId, queryClient]);

  return null;
}

/**
 * Clerk for the whole app. It sits inside the router so Clerk's own redirects
 * go through react-router instead of reloading the page.
 */
export function ClerkWithRouter({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/signin"
      signUpUrl="/signup"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/signin"
      appearance={clerkAppearance}
    >
      <ClearCacheWhenUserChanges />
      {children}
    </ClerkProvider>
  );
}
