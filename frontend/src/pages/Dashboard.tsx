import { useCallback, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BookmarkPlus, Plus, Search, Share2 } from "lucide-react";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { OversizedCard } from "../components/OversizedCard";
import { BentoGrid, BentoItem } from "../components/BentoGrid";
import { Sidebar } from "../components/Sidebar";
import { CreateComponent } from "../components/CreateComponent";
import useContent from "../hooks/useContent";
import { CONTENT_QUERY_KEY } from "../lib/queryKeys";
import { type ContentItem, getContentKey } from "../lib/content";
import api from "../lib/axios";
import { getToken } from "../lib/session";
import toast from "react-hot-toast";

type ContentFilter = "all" | "twitter" | "youtube";

export function Dashboard() {
  const [modelOpen, setModelOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ContentFilter>("all");
  const [search, setSearch] = useState("");
  const { content, error: contentError } = useContent();
  const queryClient = useQueryClient();
  // The card just saved from the dialog gets a one-time entrance; cards on
  // load appear as they are.
  const [savedLink, setSavedLink] = useState<string | null>(null);
  const clearSavedLink = useCallback(() => setSavedLink(null), []);

  // Filters and search only hide cards. Every card stays mounted, so the
  // posts and videos it embeds never reload when they come back into view.
  const query = search.trim().toLowerCase();
  const isVisible = useCallback(
    ({ type, title }: ContentItem) =>
      (activeFilter === "all" || type === activeFilter) &&
      title.toLowerCase().includes(query),
    [activeFilter, query],
  );
  const visibleCount = useMemo(
    () => content.filter(isVisible).length,
    [content, isVisible],
  );
  const loadFailed = Boolean(contentError) && content.length === 0;

  async function shareLibrary() {
    try {
      const res = await api.post(
        "/v1/brain/share",
        { share: true },
        {
          headers: {
            Authorization: getToken() ?? "",
          },
        },
      );

      const hash: string | undefined =
        res.data?.hash ??
        (typeof res.data?.message === "string"
          ? res.data.message.replace(/^\//, "")
          : undefined);

      if (!hash) {
        toast.error("Could not generate share link.");
        return;
      }

      await navigator.clipboard.writeText(
        `${window.location.origin}/share/${hash}`,
      );
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to generate share link.");
    }
  }

  // An item is deleted by its link. An oversized item has none, so it is
  // deleted by its id instead. This needs DELETE /v1/content to accept
  // `{ id }` (the item's _id, scoped to the signed-in user) as well as
  // `{ link }`; until the server does, deleting an oversized item fails and
  // shows the error toast below.
  const removeContent = useCallback(
    async (target: { link: string } | { id: string }) => {
      try {
        await api.delete("/v1/content", {
          data: target,
          headers: {
            Authorization: getToken() ?? "",
          },
        });
        toast.success("Saved content deleted.");
        await queryClient.invalidateQueries({ queryKey: CONTENT_QUERY_KEY });
      } catch {
        toast.error("Failed to delete saved content.");
      }
    },
    [queryClient],
  );
  const deleteContent = useCallback(
    (link: string) => removeContent({ link }),
    [removeContent],
  );
  const deleteOversizedContent = useCallback(
    (id: string) => removeContent({ id }),
    [removeContent],
  );

  const openCreate = () => setModelOpen(true);
  const addSaveLabel = (
    <>
      <Plus size={17} />
      Add a save
    </>
  );

  return (
    <div className="app-shell min-h-screen">
      <Sidebar activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      <CreateComponent
        open={modelOpen}
        onClose={() => setModelOpen(false)}
        onSaved={setSavedLink}
      />

      <main className="mx-auto min-h-screen max-w-[1440px] px-4 pt-32 pb-14 sm:px-7 sm:pt-24 lg:ml-62 lg:px-10 lg:pt-10">
        <header className="border-border-separator flex flex-col gap-6 border-b pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-text-primary text-5xl leading-none tracking-tight sm:text-6xl">
              Your library
            </h1>
            <p className="text-text-secondary mt-3 max-w-lg text-sm leading-6">
              A considered collection of things worth keeping.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={shareLibrary}
              title="Copy a shareable link to your library"
            >
              <Share2 size={16} />
              Share library
            </Button>
            <Button
              variant="primary"
              onClick={openCreate}
              title="Save a video or post to your library"
            >
              {addSaveLabel}
            </Button>
          </div>
        </header>

        <section aria-label="Saved content" className="pt-6">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-text-primary text-sm font-medium">
              {visibleCount} {visibleCount === 1 ? "item" : "items"}
              {search || activeFilter !== "all" ? " found" : " saved"}
            </p>
            <label className="relative block w-full sm:max-w-xs">
              <Search
                size={17}
                aria-hidden="true"
                className="text-text-field-secondary pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your library"
                aria-label="Search your library"
                className="border-border-field bg-bg-field text-text-field placeholder:text-text-field-secondary focus:border-border-field-focus min-h-11 w-full rounded-lg border py-2.5 pr-4 pl-10 text-base [color-scheme:light] transition-colors outline-none sm:text-sm"
              />
            </label>
          </div>

          {loadFailed ? (
            <p role="alert" className="text-text-secondary text-center text-sm">
              Could not load your saved content. Please try again.
            </p>
          ) : (
            <BentoGrid>
              {content.map((item, index) => (
                <BentoItem
                  key={getContentKey(item, index)}
                  hidden={!isVisible(item)}
                >
                  {item.oversized ? (
                    <OversizedCard
                      title={item.title}
                      id={item._id}
                      onDelete={deleteOversizedContent}
                    />
                  ) : (
                    <Card
                      type={item.type}
                      link={item.link}
                      title={item.title}
                      entering={item.link === savedLink}
                      onEntered={clearSavedLink}
                      onDelete={deleteContent}
                    />
                  )}
                </BentoItem>
              ))}
            </BentoGrid>
          )}

          {!loadFailed && visibleCount === 0 && (
            <div
              data-sheet
              className="border-border-surface bg-bg-surface flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center"
            >
              <span className="bg-bg-subtle text-accent-text grid size-12 place-items-center rounded-xl">
                <BookmarkPlus size={22} strokeWidth={1.7} />
              </span>
              <h2 className="font-display text-text-primary mt-4 text-3xl">
                {search
                  ? "Nothing matches that search"
                  : "Start your collection"}
              </h2>
              <p className="text-text-secondary mt-2 max-w-sm text-sm leading-6">
                {search
                  ? "Try another title or switch to a different collection."
                  : "Save a video or post you want to come back to. It will be here when you need it."}
              </p>
              {!search && (
                <Button variant="primary" className="mt-5" onClick={openCreate}>
                  <Plus size={17} />
                  Add your first save
                </Button>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
