import { z } from "zod";

// Limits for saved content. The Mongoose schema (model/content.ts) and the
// legacy-content checks on the read endpoints use the same numbers.
export const MAX_TITLE_LENGTH = 200;
export const MAX_LINK_LENGTH = 2048;
export const MAX_TYPE_LENGTH = 50;

// A user can keep this many saved items. Only creating a new one is blocked
// at the cap; reading and deleting existing items is never limited by it.
export const MAX_ITEMS_PER_USER = 1000;

// Control characters (tab, newline, NUL, DEL, ...). The URL parser silently
// drops some of them, so a raw string that holds them would be stored
// differently from what was validated.
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/;

// Only http and https. "new URL" alone would accept javascript:, data: and
// file: links, which must never end up in an href. The prefix check also
// rejects forms like "https:example.com" that the parser tolerates.
const isHttpUrl = (value: string) => {
	if (!/^https?:\/\//i.test(value) || CONTROL_CHARS.test(value)) {
		return false;
	}

	try {
		const { protocol } = new URL(value);
		return protocol === "http:" || protocol === "https:";
	} catch {
		return false;
	}
};

// "type" is not limited to a fixed list on purpose: the app only sends
// "youtube" or "twitter" today, but items saved earlier may carry other values
// and the client falls back to the stored one for links from other sites.
// Strings are trimmed first, so a title of only spaces counts as empty.
export const reqBodyContent = z.object({
	title: z
		.string()
		.trim()
		.min(1, "Title is required")
		.max(MAX_TITLE_LENGTH, `Title must be at most ${MAX_TITLE_LENGTH} characters`),
	link: z
		.string()
		.trim()
		.max(MAX_LINK_LENGTH, `Link must be at most ${MAX_LINK_LENGTH} characters`)
		.refine(isHttpUrl, "Link must be a valid http:// or https:// URL"),
	type: z
		.string()
		.trim()
		.min(1, "Type is required")
		.max(MAX_TYPE_LENGTH, `Type must be at most ${MAX_TYPE_LENGTH} characters`),
});
