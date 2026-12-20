import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { clearSession } from "../lib/session";

/**
 * Signs out: clears the session, leaves for the sign-in page (replacing the
 * current entry, so Back doesn't return to the library) and drops every
 * cached query, so the next person to sign in on this browser never sees
 * this library. `expired` is for a token the server rejected.
 */
export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useCallback(
    ({ expired = false }: { expired?: boolean } = {}) => {
      clearSession();
      navigate("/signin", { replace: true });
      queryClient.clear();
      if (expired) toast.error("Your session has expired. Sign in again.");
      else toast.success("You're logged out.");
    },
    [navigate, queryClient],
  );
}
