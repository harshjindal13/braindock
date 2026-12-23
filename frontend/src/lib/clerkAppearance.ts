import type { ClerkProviderProps } from "@clerk/react";

type Appearance = NonNullable<ClerkProviderProps["appearance"]>;

/* How Clerk's components are dressed to match the app. Every colour is one of
   our semantic tokens (index.css) rather than a value, so Clerk follows the
   theme switch with no JavaScript, and the sign-in panel (a data-sheet) gets
   its white palette in dark mode the way the rest of the app does. Fonts need
   nothing: Clerk inherits the page's. */

// SignIn and SignUp sit in AuthShell's panel, which already is the card: drop
// Clerk's own card chrome and fill the panel. The page prints its own heading,
// so Clerk's header (logo, title, subtitle) is hidden on the first step, where
// it would say the same thing twice. Later steps keep it: "Verify your email"
// and the account being signed in to are what tell the person what is asked.
// (Clerk puts the step on the card as a class, such as cl-signUp-start.)
const inPanel = {
  options: { elevation: "flush" },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full",
    header: "in-[.cl-signIn-start]:hidden in-[.cl-signUp-start]:hidden",
  },
} satisfies Appearance["signIn"];

export const clerkAppearance: Appearance = {
  // Clerk's styles go in this layer (ordered in index.css), so the Tailwind
  // classes in `elements` below beat them.
  cssLayerName: "clerk",
  variables: {
    colorPrimary: "var(--color-accent-solid)",
    colorPrimaryForeground: "var(--color-text-on-accent)",
    colorBackground: "var(--color-bg-surface)",
    colorForeground: "var(--color-text-primary)",
    colorMutedForeground: "var(--color-text-secondary)",
    colorNeutral: "var(--color-text-primary)",
    colorInput: "var(--color-bg-field)",
    colorInputForeground: "var(--color-text-field)",
    colorDanger: "var(--color-danger-text)",
    colorModalBackdrop: "var(--color-bg-overlay)",
    borderRadius: "0.5rem",
  },
  elements: {
    // Pills in light and rounded rectangles in dark, like our own buttons.
    formButtonPrimary: "rounded-control",
    socialButtonsBlockButton: "rounded-control",
  },
  signIn: inPanel,
  signUp: inPanel,
  // The account modal opens on the page, not in a sheet, so in dark mode the
  // page tokens above would give it a see-through card and white fields. Use
  // the account menu's solid surface, and fields that suit it.
  userProfile: {
    variables: {
      colorBackground: "var(--color-bg-popover)",
      colorInput: "var(--color-bg-subtle)",
      colorInputForeground: "var(--color-text-primary)",
    },
    elements: {
      // "Delete account" is filled with colorDanger, which in dark mode is the
      // pale red used for text, so Clerk's white label vanishes on it. The
      // modal's own surface colour reads on both: white on dark red in light
      // mode, dark navy on pale red in dark mode. (Tailwind reads "_" inside
      // [...] as a space, so Clerk's double underscore is escaped, and
      // String.raw keeps those backslashes in the class.)
      formButtonPrimary: String.raw`in-[.cl-profileSection\_\_danger]:text-(color:--color-bg-popover)`,
    },
  },
};
