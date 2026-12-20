import { useState } from "react";
import { getYouTubeEmbedUrl } from "../lib/content";
import { cn } from "../lib/utils";
import { EmbedFallback } from "./EmbedFallback";
import { VideoSkeleton } from "./Skeleton";

/**
 * A YouTube player, loaded by the browser as it nears the screen. A
 * video-shaped skeleton holds its exact 16:9 place until the player has
 * loaded, then the player fades in. The player stays in place underneath, so
 * lazy loading still sees where it is.
 */
export function YouTubeEmbed({ link, title }: { link: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  const src = getYouTubeEmbedUrl(link);

  if (!src) {
    return (
      <EmbedFallback
        link={link}
        message="This video can’t be shown here."
        action="Open on YouTube"
        className="aspect-video rounded-lg"
      />
    );
  }

  return (
    <div className="relative aspect-video" aria-busy={!loaded}>
      {!loaded && <VideoSkeleton />}
      <iframe
        className={cn(
          "bg-bg-subtle ease-smooth absolute inset-0 size-full rounded-lg transition-opacity duration-200",
          loaded ? "opacity-100" : "opacity-0",
        )}
        src={src}
        title={`YouTube video: ${title}`}
        loading="lazy"
        inert={!loaded}
        onLoad={() => setLoaded(true)}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
