import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useClerk } from "@clerk/react";
import toast from "react-hot-toast";

/**
 * Signs out: ends the Clerk session, leaves for the sign-in page (replacing
 * the current entry, so Back doesn't return to the library) and drops every
 * cached query, so the next person to sign in on this browser never sees
 * this library. `expired` is for a token the server rejected.
 */
export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { signOut } = useClerk();

  return useCallback(
    async ({ expired = false }: { expired?: boolean } = {}) => {
      // The callback takes the place of Clerk's own redirect, which would add
      // a history entry instead of replacing this one.
      await signOut(() => navigate("/signin", { replace: true }));
      queryClient.clear();
      if (expired) toast.error("Your session has expired. Sign in again.");
      else toast.success("You're logged out.");
    },
    [navigate, queryClient, signOut],
  );
}
