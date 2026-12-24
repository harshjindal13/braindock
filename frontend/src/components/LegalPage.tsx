import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";
import { Wordmark } from "./landing/brand";
import "./landing/landing.css";

export const CONTACT_EMAIL = "support@harshjindal.dev";

export type LegalSection = { id: string; title: string; body: ReactNode };

type LegalPageProps = {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
};

export function ContactLink() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

/* The shell of /privacy and /terms, in the landing page's look. */
export function LegalPage({ title, updated, intro, sections }: LegalPageProps) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · Braindock`;
    // The router keeps the old scroll position, so arriving from a footer
    // would otherwise start at the bottom of this page.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className="landing">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="mx-auto flex min-h-16 max-w-[720px] items-center justify-between gap-4 px-5">
        <Link
          to="/"
          rel="home"
          aria-label="Braindock home"
          className="text-coal rounded-md"
        >
          <Wordmark className="text-[23px] sm:text-[26px]" />
        </Link>
        <Link to="/signin" className="landing-nav-link">
          Sign in
        </Link>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-[720px] px-5 pt-12 pb-20 outline-none sm:pt-16"
      >
        <h1 className="font-editorial text-coal text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.04] tracking-[-0.02em]">
          {title}
        </h1>
        <p className="text-stone mt-4 text-sm">Last updated {updated}</p>
        <div className="legal-text mt-8">{intro}</div>

        <nav
          aria-labelledby="contents-title"
          className="bg-panel mt-10 rounded-2xl px-6 py-5"
        >
          <p id="contents-title" className="text-sm font-semibold">
            On this page
          </p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px]">
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className="landing-nav-link">
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map(({ id, title, body }, index) => (
          <section
            key={id}
            id={id}
            aria-labelledby={`${id}-title`}
            className="scroll-mt-6 pt-12"
          >
            <h2
              id={`${id}-title`}
              className="font-editorial text-coal text-[28px] leading-tight"
            >
              {index + 1}. {title}
            </h2>
            <div className="legal-text mt-4">{body}</div>
          </section>
        ))}
      </main>

      <footer className="border-rule mx-auto flex max-w-[720px] flex-wrap items-center justify-between gap-3 border-t px-5 py-8 text-sm">
        <nav aria-label="Legal" className="flex gap-5">
          <Link to="/privacy" className="landing-nav-link text-sm">
            Privacy Policy
          </Link>
          <Link to="/terms" className="landing-nav-link text-sm">
            Terms of Service
          </Link>
        </nav>
        <span className="text-stone">
          © {new Date().getFullYear()} Braindock
        </span>
      </footer>
    </div>
  );
}
