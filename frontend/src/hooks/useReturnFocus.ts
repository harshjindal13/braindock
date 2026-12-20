import { useLayoutEffect } from "react";

/**
 * While `active`, remembers what had focus when it turned on (usually the
 * button that opened a dialog) and hands focus back to it when it turns off.
 * A layout effect, so it reads the opener before anything inside moves focus.
 */
export function useReturnFocus(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    const opener = document.activeElement;
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [active]);
}
