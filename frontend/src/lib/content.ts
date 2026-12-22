/* A saved item, and what its link tells us: the source it comes from and the
   ids its embed needs. Shared by the dashboard and the shared-library page. */

export type ContentType = "twitter" | "youtube";

export type ContentItem = {
  /** The record id, when the server sends it. */
  _id?: string;
  title: string;
  link: string;
  type: ContentType;
  /** A legacy item too large to send whole. Its title, link and type were
      cut short and its link is an empty string, so it has no source to open
      or embed. The owner can still delete it. */
  oversized?: boolean;
};

/** The source a link points at, read from its hostname. A link from neither
    source keeps the type it was saved with. */
export function getContentType(
  link: string,
  savedType: ContentType,
): ContentType {
  if (!link) return savedType;

  const hostname = link
    .match(/^https?:\/\/([^/?#]+)/i)?.[1]
    ?.toLowerCase()
    .replace(/^www\./, "")
    .replace(/:\d+$/, "");

  if (
    hostname === "youtube.com" ||
    hostname === "youtu.be" ||
    hostname?.endsWith(".youtube.com")
  ) {
    return "youtube";
  }

  if (
    hostname === "x.com" ||
    hostname === "twitter.com" ||
    hostname?.endsWith(".x.com") ||
    hostname?.endsWith(".twitter.com")
  ) {
    return "twitter";
  }

  return savedType;
}

/** Normalises every item's type by its link. An oversized item has no link
    to read, and its type was cut short, so it is left as it came. */
export const withContentTypes = (items: ContentItem[]): ContentItem[] =>
  items.map((item) =>
    item.oversized
      ? item
      : { ...item, type: getContentType(item.link, item.type) },
  );

/** A list key that stays unique when several oversized items all have an
    empty link. */
export const getContentKey = (item: ContentItem, index: number) =>
  item.oversized ? `oversized:${item._id ?? index}` : item.link;

/** The YouTube player URL for a watch, short or embed link. */
export function getYouTubeEmbedUrl(link: string) {
  const videoId = link.match(
    /(?:youtu\.be\/|youtube\.com\/(?:.*v=|.*\/|embed\/))([^&?]*)/,
  )?.[1];
  return videoId ? `https://www.youtube.com/embed/${videoId}` : undefined;
}

/** The post id in an X / Twitter status link. */
export const getTweetId = (link: string) =>
  link.match(/\/status(?:es)?\/(\d+)/)?.[1];
