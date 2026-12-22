import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router";
import api from "../lib/axios";
import { type ContentItem, withContentTypes } from "../lib/content";
import { BentoGrid, BentoItem } from "../components/BentoGrid";
import { BrandTile } from "../components/BrandTile";
import { Card } from "../components/Card";
import { Bone, CardSkeleton } from "../components/Skeleton";
import { ThemeToggle } from "../components/ThemeToggle";

type SharedBrainData = {
  username: string;
  content: ContentItem[];
  nextOffset?: number | null;
};

type ShareState =
  | { status: "loading" }
  | { status: "ready"; data: SharedBrainData }
  | { status: "error"; message: string };

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
  }

  if (error instanceof Error) return error.message;
  return "Could not load this shared library.";
}

function SharedHeading({ username }: { username: string }) {
  return (
    <h1 className="font-display text-text-primary mt-2 text-5xl leading-tight tracking-tight sm:text-6xl">
      {username}&apos;s collection
    </h1>
  );
}

const Eyebrow = () => (
  <span className="text-accent-text inline-block text-sm font-medium">
    Shared library
  </span>
);

/* The page as it will look, in placeholders: the heading and item count, and
   three cards. Each placeholder fills the line box of the text it stands in
   for, so nothing moves when the library arrives. */
function SharedLibrarySkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading shared library…</span>
      <div aria-hidden="true">
        <header className="border-border-separator mt-14 border-b pb-7">
          <Eyebrow />
          <div className="motion-safe:animate-pulse">
            <div className="mt-2 flex h-15 items-center sm:h-[4.6875rem]">
              <Bone className="h-10 w-3/4 max-w-md rounded-xl sm:h-12" />
            </div>
            <div className="mt-3 flex h-5 items-center">
              <Bone className="h-2.5 w-24" />
            </div>
          </div>
        </header>
        <BentoGrid className="mt-7">
          {[0, 1, 2].map((placeholder) => (
            <BentoItem key={placeholder}>
              <CardSkeleton />
            </BentoItem>
          ))}
        </BentoGrid>
      </div>
    </div>
  );
}

export function SharedBrain() {
  const { shareLink } = useParams();
  const [state, setState] = useState<ShareState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    if (!shareLink) return;

    const loadPages = async () => {
      let offset = 0;
      let nextOffset: number | null = 0;
      let data: SharedBrainData | undefined;
      const content: ContentItem[] = [];
      while (nextOffset !== null) {
        const response = await api.get<SharedBrainData>(`/v1/brain/${encodeURIComponent(shareLink)}`, { params: { offset } });
        data = response.data;
        content.push(...data.content);
        nextOffset = data.nextOffset ?? null;
        if (nextOffset !== null) offset = nextOffset;
      }
      if (!data) throw new Error("The shared library response is invalid.");
        if (
          typeof data?.username !== "string" ||
          !Array.isArray(data.content) || !Array.isArray(content)
        ) {
          throw new Error("The shared library response is invalid.");
        }

        if (active) {
          setState({
            status: "ready",
            data: { ...data, content: withContentTypes(content) },
          });
        }
    };
    loadPages().catch((error: unknown) => {
        if (active)
          setState({ status: "error", message: getErrorMessage(error) });
      });

    return () => {
      active = false;
    };
  }, [shareLink]);

  const visibleState: ShareState = shareLink
    ? state
    : { status: "error", message: "This share link is incomplete." };

  return (
    <main className="app-shell min-h-screen px-4 py-8 sm:px-7 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="border-border-inset bg-bg-subtle text-text-primary hover:border-border-surface-hover hover:bg-bg-hover inline-flex items-center gap-2.5 rounded-2xl border py-2 pr-4 pl-2 text-base font-semibold transition-colors"
          >
            <BrandTile />
            Braindock
          </Link>
          <ThemeToggle />
        </div>

        {visibleState.status === "loading" && <SharedLibrarySkeleton />}

        {visibleState.status === "error" && (
          <section className="border-border-surface bg-bg-surface text-text-primary mx-auto mt-16 max-w-lg rounded-2xl border p-8 text-center dark:shadow-xl dark:backdrop-blur-xl">
            <h1 className="font-display text-4xl">This link isn’t available</h1>
            <p className="text-text-secondary mt-3 text-sm leading-6">
              {visibleState.message}
            </p>
            <Link
              to="/dashboard"
              className="bg-accent-solid text-text-on-accent hover:bg-accent-solid-hover rounded-control mt-6 inline-flex min-h-11 items-center px-4 text-sm font-semibold transition-colors"
            >
              Go to Braindock
            </Link>
          </section>
        )}

        {visibleState.status === "ready" && (
          <>
            <header className="border-border-separator mt-14 border-b pb-7">
              <Eyebrow />
              <SharedHeading username={visibleState.data.username} />
              <p className="text-text-secondary mt-3 text-sm">
                {visibleState.data.content.length}{" "}
                {visibleState.data.content.length === 1
                  ? "saved item"
                  : "saved items"}
              </p>
            </header>

            {visibleState.data.content.length > 0 ? (
              <BentoGrid className="mt-7">
                {visibleState.data.content.map(({ title, link, type }) => (
                  <BentoItem key={link}>
                    <Card title={title} link={link} type={type} />
                  </BentoItem>
                ))}
              </BentoGrid>
            ) : (
              <p className="text-text-secondary mt-12 text-center text-sm">
                This library doesn’t have any saved items yet.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
