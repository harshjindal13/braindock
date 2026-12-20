import { useEffect } from "react";
import { Navigate, Outlet } from "react-router";
import { useLogout } from "../hooks/useLogout";
import { setUnauthorizedHandler } from "../lib/axios";
import { getToken } from "../lib/session";

/**
 * Route guard for signed-in pages. With no token it replaces the visit with
 * the sign-in page; while it is mounted, a token the server rejects (401)
 * signs the person out.
 */
export function RequireAuth() {
  const logout = useLogout();
  const signedIn = Boolean(getToken());

  useEffect(() => {
    if (!signedIn) return;
    // Several requests can fail at once: only the first one signs out.
    setUnauthorizedHandler(() => {
      if (getToken()) logout({ expired: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, signedIn]);

  if (!signedIn) return <Navigate to="/signin" replace />;
  return <Outlet />;
}
