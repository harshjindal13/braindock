import type { ReactNode } from "react";
import { Heart, Link2, MessageCircle, Play, Repeat2, Search, Trash2 } from "lucide-react";
import { XMark, YouTubeMark } from "./brand";
import { Reveal } from "./Reveal";

function Tile({
  title,
  body,
  visual,
  className = "",
  delay = 0,
}: {
  title: string;
  body: string;
  visual: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className={`feature-tile ${className}`}>
      <article className="flex h-full flex-col">
        <div className="feature-visual" aria-hidden="true">
          {visual}
        </div>
        <div className="px-6 pt-6 pb-7 sm:px-8">
          <h3 className="text-coal text-[17px] leading-6 font-semibold">{title}</h3>
          <p className="text-stone mt-1.5 max-w-[46ch] text-[15px] leading-6">{body}</p>
        </div>
      </article>
    </Reveal>
  );
}

function SourceChip({ kind }: { kind: "youtube" | "x" }) {
  return (
    <span className="bg-paper text-coal grid size-8 shrink-0 place-items-center rounded-[9px]">
      {kind === "youtube" ? <YouTubeMark size={15} /> : <XMark size={13} />}
    </span>
  );
}

/* A saved video, its player right on the card */
function VideoVisual() {
  return (
    <div className="mock-surface mx-auto mt-8 w-[min(100%-3rem,460px)] p-3.5 sm:mt-10">
      <div className="flex items-center gap-3">
        <SourceChip kind="youtube" />
        <span className="text-coal min-w-0 flex-1 truncate text-[14px] font-semibold">
          How spaced repetition rewires memory
        </span>
        <span className="text-stone grid size-8 shrink-0 place-items-center">
          <Trash2 size={15} />
        </span>
      </div>
      <div className="bd-tone-0 mt-3.5 grid aspect-video place-items-center rounded-[12px]">
        <span className="video-play">
          <Play size={20} fill="currentColor" strokeWidth={0} className="ml-0.5" />
        </span>
      </div>
    </div>
  );
}

/* A saved X post, embedded rather than a bare link */
function PostVisual() {
  return (
    <div className="mock-surface mx-auto mt-8 w-[min(100%-3rem,340px)] p-4 sm:mt-10">
      <div className="flex items-center gap-2.5">
        <span className="text-coal grid size-9 shrink-0 place-items-center rounded-full bg-[#e6cfb8] text-[12px] font-semibold">
          MC
        </span>
        <div className="min-w-0 flex-1 text-[13px] leading-[18px]">
          <div className="text-coal truncate font-semibold">Maya Chen</div>
          <div className="text-stone truncate">@mayadraws</div>
        </div>
        <XMark size={14} className="text-coal shrink-0" />
      </div>
      <p className="text-coal mt-3 text-[14px] leading-[21px]">
        Keep a list of questions you can't answer yet. It's the best reading
        list you'll ever have.
      </p>
      <div className="text-stone mt-3.5 flex items-center gap-6">
        <MessageCircle size={15} />
        <Repeat2 size={16} />
        <Heart size={15} />
      </div>
      <div className="mt-3.5 h-28 rounded-[12px] bg-gradient-to-br from-[#e9e4dd] to-[#d6cfc5]" />
    </div>
  );
}

/* Search by the name you gave it, or filter by source */
function SearchVisual() {
  const results = [
    { kind: "youtube" as const, title: "How memory works" },
    { kind: "x" as const, title: "Memory palaces, a thread" },
  ];
  return (
    <div className="mx-auto mt-8 flex w-[min(100%-3rem,340px)] flex-col gap-3 sm:mt-10">
      <div className="mock-surface flex h-11 items-center gap-2.5 rounded-full px-4">
        <Search size={15} className="text-stone shrink-0" />
        <span className="text-coal text-[14px]">memory</span>
        <span className="search-caret" />
      </div>
      <div className="mock-segmented">
        <span data-on>Everything</span>
        <span>X / Twitter</span>
        <span>YouTube</span>
      </div>
      <div className="mock-surface flex flex-col p-1.5">
        {results.map((result) => (
          <div key={result.title} className="flex items-center gap-3 rounded-[10px] p-2.5">
            <SourceChip kind={result.kind} />
            <span className="text-coal min-w-0 flex-1 truncate text-[13.5px] font-medium">
              {result.title}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-3 p-2.5 opacity-60">
          <span className="bg-paper size-8 shrink-0 rounded-[9px]" />
          <span className="bg-coal/10 h-1.5 w-[55%] rounded-full" />
        </div>
      </div>
    </div>
  );
}

/* What someone sees when you send them your link */
function ShareVisual() {
  const host = typeof window === "undefined" ? "localhost" : window.location.host;
  const cards = [
    { kind: "youtube" as const, title: "Spaced repetition", tone: 0 },
    { kind: "x" as const, title: "Keep a list of open questions", tone: -1 },
    { kind: "youtube" as const, title: "A calm desk for deep work", tone: 1 },
  ];
  return (
    <div className="mock-surface mx-6 mt-8 overflow-hidden sm:mx-10 sm:mt-10">
      <div className="border-coal/[0.07] flex items-center gap-3 border-b px-4 py-3">
        <span className="bg-paper text-coal flex min-w-0 flex-1 items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px]">
          <Link2 size={13} className="text-stone shrink-0" />
          <span className="truncate">
            {host}/share/<span className="text-stone">q7Lm2xKd9p</span>
          </span>
        </span>
      </div>
      <div className="px-5 pt-5 sm:px-6">
        <div className="text-ember-deep text-[12.5px] font-medium">Shared library</div>
        <div className="font-editorial text-coal mt-1 text-[28px] leading-none">
          maya's collection
        </div>
        <div className="text-stone mt-2 text-[12.5px]">13 saved items</div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {cards.map((card, i) => (
            <div
              key={card.title}
              className={`border-coal/[0.08] rounded-[14px] border bg-white p-3 ${i === 2 ? "hidden sm:block" : ""}`}
            >
              <div className="flex items-center gap-2.5">
                <SourceChip kind={card.kind} />
                <span className="text-coal line-clamp-2 min-w-0 flex-1 text-[12.5px] leading-[17px] font-semibold">
                  {card.title}
                </span>
              </div>
              {card.tone >= 0 ? (
                <div className={`bd-tone-${card.tone} mt-3 aspect-video rounded-[9px]`} />
              ) : (
                <div className="bg-paper mt-3 flex aspect-video flex-col justify-center gap-2 rounded-[9px] px-3">
                  <span className="bg-coal/10 h-1.5 w-[85%] rounded-full" />
                  <span className="bg-coal/10 h-1.5 w-[70%] rounded-full" />
                  <span className="bg-coal/10 h-1.5 w-[45%] rounded-full" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FeatureGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
      <Tile
        className="md:col-span-2 lg:col-span-4"
        title="Videos play right where you saved them"
        body="Each saved YouTube video keeps its player on the card, so you can watch without leaving your library."
        visual={<VideoVisual />}
      />
      <Tile
        className="lg:col-span-2"
        delay={80}
        title="X posts show up in full"
        body="Saved posts appear as embedded posts, not bare links you have to open one by one."
        visual={<PostVisual />}
      />
      <Tile
        className="lg:col-span-2"
        title="Find anything by its name"
        body="Search the names you gave your saves, or show only YouTube videos or only X posts."
        visual={<SearchVisual />}
      />
      <Tile
        className="md:col-span-2 lg:col-span-4"
        delay={80}
        title="Share your whole library with one link"
        body="Copy a read-only link to everything you've saved. Anyone with it can look through your library. Only you can change it."
        visual={<ShareVisual />}
      />
    </div>
  );
}
