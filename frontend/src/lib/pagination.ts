/* Reads every page of an offset-paginated list, trusting the server only as
   far as it can be checked: the offset must move forward on every page and the
   number of pages is bounded, so a server that repeats an offset (or never
   finishes) ends in an error instead of an endless request loop. */

/** Most pages one load will fetch: 600 pages of 20 is 12,000 items. */
export const MAX_PAGES = 600;

export class PaginationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaginationError";
  }
}

type Page = { nextOffset?: number | null };

/**
 * Fetches pages from offset 0 until a page reports no `nextOffset`, and
 * returns them in order.
 *
 * Throws a `PaginationError` if `nextOffset` is not a number greater than the
 * offset that was just requested, or if there are still more pages after
 * `maxPages`. Aborting `signal` stops the loop before the next request and
 * rejects with the signal's reason; the caller is expected to pass the same
 * signal to the request itself.
 */
export async function loadAllPages<T extends Page>(
  fetchPage: (offset: number) => Promise<T>,
  {
    signal,
    maxPages = MAX_PAGES,
  }: { signal?: AbortSignal; maxPages?: number } = {},
): Promise<T[]> {
  const pages: T[] = [];
  let offset = 0;

  for (;;) {
    signal?.throwIfAborted();

    const page = await fetchPage(offset);
    pages.push(page);

    const next = page.nextOffset ?? null;
    if (next === null) return pages;

    if (typeof next !== "number" || !Number.isFinite(next) || next <= offset) {
      throw new PaginationError("The server returned an invalid page offset.");
    }
    if (pages.length >= maxPages) {
      throw new PaginationError("The library has too many pages to load.");
    }
    offset = next;
  }
}
