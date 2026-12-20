import { useSyncExternalStore } from "react";
import { getTheme, subscribe, type Theme } from "./theme";

const getServerTheme = (): Theme => "light";

/** The current theme. Re-renders on a toggle, an OS change or another tab. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, getServerTheme);
}
