import { lazy, Suspense, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@clerk/react";
import { Pause, Play } from "lucide-react";
import { Wordmark } from "../components/landing/brand";
import { ClosingCard } from "../components/landing/ClosingCard";
import { Faq } from "../components/landing/Faq";
import { FeatureGrid } from "../components/landing/FeatureGrid";
import { Reveal } from "../components/landing/Reveal";
import { SavesMarquee } from "../components/landing/SavesMarquee";
import { Steps } from "../components/landing/Steps";
import { usePrefersReducedMotion } from "../components/landing/hooks";
import "../components/landing/landing.css";

const LibraryDemo = lazy(() =>
  import("../components/landing/LibraryDemo").then(({ LibraryDemo }) => ({
    default: LibraryDemo,
  })),
);

const SECTIONS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

function Header({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="landing-header">
      <div className="mx-auto flex min-h-16 max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-8">
        <Link
          to="/"
          rel="home"
          aria-label="Braindock home"
          className="text-coal rounded-md"
        >
          <Wordmark className="text-[23px] sm:text-[26px]" />
        </Link>
        <nav
          aria-label="Page sections"
          className="hidden items-center gap-8 md:flex"
        >
          {SECTIONS.map(({ href, label }) => (
            <a key={href} href={href} className="landing-nav-link">
              {label}
            </a>
          ))}
        </nav>
        <div className="auth-slot flex items-center gap-1.5">
          {signedIn ? (
            <Link to="/dashboard" className="landing-cta landing-cta--small">
              Open your dock
            </Link>
          ) : (
            <>
              <Link
                to="/signin"
                className="landing-nav-link px-3 py-2 whitespace-nowrap"
              >
                Sign in
              </Link>
              <Link to="/signup" className="landing-cta landing-cta--small">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Hero({ signedIn }: { signedIn: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);

  return (
    <section aria-labelledby="hero-title" className="px-3 sm:px-5">
      <div className="hero-panel">
        <div className="hero-copy mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-6 pt-14 sm:px-10 sm:pt-20 lg:grid-cols-12 lg:gap-12 lg:pt-24">
          <h1
            id="hero-title"
            className="font-editorial text-coal min-w-0 text-[clamp(3rem,7.4vw,5.75rem)] leading-[0.98] tracking-[-0.025em] text-balance lg:col-span-8"
          >
            Your second brain for the internet.
          </h1>
          <div className="min-w-0 lg:col-span-4 lg:self-end lg:pb-2">
            <p className="text-coal/80 max-w-[44ch] text-[17px] leading-7 sm:text-lg sm:leading-8">
              Braindock keeps the YouTube videos and X posts you want to
              remember. Name them, search them, and share your whole library
              with one link.
            </p>
            <div className="auth-slot mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              {signedIn ? (
                <Link to="/dashboard" className="landing-cta">
                  Open your dock
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="landing-cta">
                    Start your second brain
                  </Link>
                  <span className="text-stone text-sm">
                    Sign up with an email or Google.
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="hero-demo-slot">
          <div
            role="img"
            aria-label="Demo of the Braindock library: a YouTube video is named, its link pasted and saved, the card appears in the library, then the library's share link is copied."
          >
            <div aria-hidden="true">
              <Suspense fallback={<div className="hero-demo-placeholder" />}>
                <LibraryDemo paused={paused} />
              </Suspense>
            </div>
          </div>
          {!reduced && (
            <button
              type="button"
              className="demo-toggle"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play demo" : "Pause demo"}
            >
              {paused ? (
                <Play
                  size={14}
                  fill="currentColor"
                  strokeWidth={0}
                  className="ml-0.5"
                />
              ) : (
                <Pause size={14} fill="currentColor" strokeWidth={0} />
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="bg-coal text-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-20 pb-10 sm:px-8 sm:pt-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <Wordmark className="text-[40px] sm:text-[48px]" />
            <p className="mt-4 max-w-[30ch] text-[15px] leading-6 text-white/65">
              Your second brain for the internet.
            </p>
          </div>
          <nav aria-label="Product" className="md:col-span-3">
            <h2 className="text-sm font-medium text-white/50">Product</h2>
            <ul className="mt-4 flex flex-col gap-3 text-[15px]">
              {SECTIONS.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className="footer-link">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Account" className="md:col-span-3">
            <h2 className="text-sm font-medium text-white/50">Account</h2>
            <ul className="auth-slot mt-4 flex flex-col gap-3 text-[15px]">
              {signedIn ? (
                <li>
                  <Link to="/dashboard" className="footer-link">
                    Open your dock
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link to="/signup" className="footer-link">
                      Register
                    </Link>
                  </li>
                  <li>
                    <Link to="/signin" className="footer-link">
                      Sign in
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </div>
        <div className="mt-20 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-white/50">
          <span>© {new Date().getFullYear()} Braindock</span>
          <nav aria-label="Legal" className="flex gap-5">
            <Link to="/privacy" className="footer-link">
              Privacy Policy
            </Link>
            <Link to="/terms" className="footer-link">
              Terms of Service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function Landing() {
  const { isLoaded, isSignedIn } = useAuth();
  // Until Clerk has loaded this is the signed-out page, with every auth-slot
  // on it invisible (landing.css), so a signed-in visitor never sees
  // "Register" turn into "Open your dock".
  const signedIn = Boolean(isSignedIn);

  return (
    <div className="landing" data-auth-pending={!isLoaded || undefined}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Header signedIn={signedIn} />

      <main id="main" tabIndex={-1} className="outline-none">
        <Hero signedIn={signedIn} />

        {/* Why: where good finds get lost, then what people keep */}
        <section aria-labelledby="why-title" className="pt-28 sm:pt-36">
          <Reveal className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <h2
              id="why-title"
              className="font-editorial text-[clamp(1.9rem,3.9vw,3.4rem)] leading-[1.12] tracking-[-0.015em] text-pretty"
            >
              <span className="text-stone">
                A video in Watch Later. A thread lost in your likes. A link you
                sent to yourself and never opened.{" "}
              </span>
              <span className="text-coal">
                Braindock gives them one place to stay.
              </span>
            </h2>
          </Reveal>
          <div className="mt-14 sm:mt-16">
            <SavesMarquee />
          </div>
        </section>

        <section
          id="features"
          aria-labelledby="features-title"
          className="mx-auto max-w-[1200px] scroll-mt-20 px-5 pt-28 sm:px-8 sm:pt-40"
        >
          <Reveal className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-12">
            <h2
              id="features-title"
              className="font-editorial text-coal text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.04] tracking-[-0.02em] text-balance lg:col-span-7"
            >
              One library for what you watch and read.
            </h2>
            <p className="text-stone max-w-[44ch] text-base leading-7 sm:text-lg sm:leading-8 lg:col-span-5 lg:pb-1">
              Paste a link, give it a name, and it stays put until you need it
              again.
            </p>
          </Reveal>
          <div className="mt-12 sm:mt-16">
            <FeatureGrid />
          </div>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-title"
          className="mx-auto max-w-[1200px] scroll-mt-20 px-5 pt-28 sm:px-8 sm:pt-40"
        >
          <Steps />
        </section>

        <section
          id="faq"
          aria-labelledby="faq-title"
          className="mx-auto grid max-w-[1200px] scroll-mt-20 grid-cols-1 gap-10 px-5 pt-28 sm:px-8 sm:pt-40 lg:grid-cols-12 lg:gap-16"
        >
          <Reveal className="lg:col-span-4">
            <h2
              id="faq-title"
              className="font-editorial text-coal text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.04] tracking-[-0.02em]"
            >
              Questions, answered.
            </h2>
          </Reveal>
          <div className="min-w-0 lg:col-span-8">
            <Faq />
          </div>
        </section>

        <section
          aria-labelledby="closing-title"
          className="px-3 pt-28 pb-24 sm:px-5 sm:pt-40 sm:pb-32"
        >
          <Reveal className="mx-auto max-w-[1200px]">
            <ClosingCard signedIn={signedIn} />
          </Reveal>
        </section>
      </main>

      <Footer signedIn={signedIn} />
    </div>
  );
}
