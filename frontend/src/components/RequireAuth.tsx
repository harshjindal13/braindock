import { useEffect, useRef } from "react";
import { Navigate, Outlet } from "react-router";
import { useAuth } from "@clerk/react";
import { useLogout } from "../hooks/useLogout";
import { setUnauthorizedHandler } from "../lib/axios";

/**
 * Route guard for signed-in pages. Until Clerk has loaded it shows an empty
 * page, so nobody is sent to sign in before it is known they are signed out.
 * Once signed out it replaces the visit with the sign-in page; while it is
 * mounted, a token the server rejects (401) signs the person out.
 */
export function RequireAuth() {
  const { isLoaded, isSignedIn } = useAuth();
  const logout = useLogout();
  const signingOut = useRef(false);

  useEffect(() => {
    if (!isSignedIn) return;
    // Several requests can fail at once: only the first one signs out.
    setUnauthorizedHandler(() => {
      if (signingOut.current) return;
      signingOut.current = true;
      void logout({ expired: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, isSignedIn]);

  if (!isLoaded) return <div className="app-shell min-h-screen" />;
  if (!isSignedIn) return <Navigate to="/signin" replace />;
  return <Outlet />;
}
