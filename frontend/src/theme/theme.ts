import { flushSync } from "react-dom";

/*
 * Theme store for the signed-in app.
 *
 * The source of truth is `data-theme` on <html>. An inline script in
 * index.html sets it before first paint (saved choice first, then the OS
 * setting), so there is no flash of the wrong theme. React reads it through
 * useSyncExternalStore (see useTheme.ts).
 *
 * Until someone picks a theme, it follows the OS and keeps following it. Once
 * they pick, the choice is saved and wins, and other open tabs follow it.
 */

export type Theme = "light" | "dark";

/* Keep in step with the inline script in index.html. */
export const THEME_STORAGE_KEY = "braindock-theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";
/* Scopes the cross-fade's timing (index.css) to the theme switch. */
const SWITCH_CLASS = "theme-switch";

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark";

function readSavedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(saved) ? saved : null;
  } catch {
    return null; // Storage can be blocked (private mode, strict settings).
  }
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The switch still applies for this visit; it just won't be remembered.
  }
}

const systemTheme = (): Theme =>
  window.matchMedia(DARK_QUERY).matches ? "dark" : "light";

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/* ---------------------------------------------------------------- store -- */

const listeners = new Set<() => void>();

function commit(theme: Theme) {
  if (getTheme() === theme) return;
  document.documentElement.dataset.theme = theme;
  listeners.forEach((listener) => listener());
}

/* Commit inside flushSync so React re-renders in the same task. A view
   transition then captures the new theme with React's changes included. */
function commitNow(theme: Theme) {
  flushSync(() => commit(theme));
}

function onSystemChange() {
  if (!readSavedTheme()) withoutTransitions(() => commitNow(systemTheme()));
}

function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
  const next = isTheme(event.newValue) ? event.newValue : systemTheme();
  withoutTransitions(() => commitNow(next));
}

export function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    window.matchMedia(DARK_QUERY).addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
  }
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window
        .matchMedia(DARK_QUERY)
        .removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    }
  };
}

/* ----------------------------------------------------------- the switch -- */

/*
 * Every colour transition firing at once would smear the switch, so they are
 * paused while it happens. The toggle's own icon (.theme-icon) keeps its
 * cross-fade.
 */
let pauseStyle: HTMLStyleElement | null = null;

function pauseTransitions() {
  if (pauseStyle) return;
  pauseStyle = document.createElement("style");
  pauseStyle.textContent =
    "*:not(.theme-icon),*::before,*::after{transition:none!important}";
  document.head.append(pauseStyle);
}

function resumeTransitions() {
  pauseStyle?.remove();
  pauseStyle = null;
}

function withoutTransitions(change: () => void) {
  pauseTransitions();
  change();
  void document.body.offsetHeight; // Flush styles while transitions are off.
  requestAnimationFrame(() => requestAnimationFrame(resumeTransitions));
}

let running: ViewTransition | null = null;

/**
 * Switch the theme and remember the choice.
 *
 * With `animate` and View Transitions support, the page cross-fades from the
 * old theme to the new one (250ms, index.css). That is opacity on two
 * snapshots, so it stays smooth however heavy the page is, and it suits
 * reduced motion too. Otherwise it switches instantly.
 */
export function setTheme(next: Theme, { animate = false } = {}) {
  saveTheme(next);

  const root = document.documentElement;
  if (!animate || typeof document.startViewTransition !== "function") {
    withoutTransitions(() => commitNow(next));
    return;
  }

  running?.skipTransition();
  root.classList.add(SWITCH_CLASS);
  pauseTransitions();

  const transition = document.startViewTransition(() => commitNow(next));
  running = transition;

  transition.finished
    .catch(() => {
      // Skipped by a newer switch, or the update failed; tidy up either way.
    })
    .finally(() => {
      if (running !== transition) return;
      running = null;
      root.classList.remove(SWITCH_CLASS);
      resumeTransitions();
    });
}
