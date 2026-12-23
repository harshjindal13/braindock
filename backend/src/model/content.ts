import mongoose, { model, Schema } from "mongoose";

const UserSchema = new Schema({
	// The Clerk user id. Unique, so one Clerk user can never get two rows. Sparse,
	// because accounts made before the move to Clerk have no clerkId, and a plain
	// unique index would treat all of those missing values as duplicates.
	clerkId: { type: String, unique: true, sparse: true },
	// A copy of the Clerk username for the public share page. No longer unique:
	// Clerk enforces that among its own users, and the old accounts that stay in
	// the database could otherwise block a new user who picks the same name.
	username: { type: String },
});

const ContentSchema = new Schema({
	title: { type: String, maxlength: 200 },
	link: { type: String, maxlength: 2048 },
	tags: [{ type: mongoose.Types.ObjectId, ref: "Tag" }],
	type: { type: String, maxlength: 50 },
	userId: {
		type: mongoose.Types.ObjectId,
		ref: "user",
		required: true,
		validate: {
			// We use an async validator
			validator: async function (
				value: mongoose.Types.ObjectId,
			): Promise<boolean> {
				// Use .exists() for better performance as it returns only the _id or null
				const user = await model("user").exists({ _id: value });
				return !!user;
			},
			message: "The provided userId does not exist in the database.",
		},
	},
});

ContentSchema.index({ userId: 1, _id: 1 });

// Longest title, link and type a saved item may have. These are the maxlength
// values in ContentSchema above; keep the two in step.
export const CONTENT_LIMITS = { title: 200, link: 2048, type: 50 } as const;

// Cut `value` to at most `max` UTF-16 units (the unit Mongoose's maxlength and
// String.length use) without leaving half of a surrogate pair at the end.
const cutToLimit = (value: string, max: number): string => {
	const cut = value.slice(0, max);
	const last = cut.charCodeAt(cut.length - 1);
	return last >= 0xd800 && last <= 0xdbff ? cut.slice(0, -1) : cut;
};

// Items saved before the length limits existed can be longer than they are
// allowed to be now. Rather than failing the whole page they sit on, a page is
// returned with such an item cut to the limits, its link emptied (a cut-off URL
// is broken and misleading) and `oversized: true` set so the client can say so.
// Items within the limits come back as the same object, with no extra field.
// Takes a plain (lean) object and never touches what is stored.
export const flagOversizedContent = <
	T extends { title?: unknown; link?: unknown; type?: unknown },
>(
	item: T,
): T | (T & { oversized: true }) => {
	const out: Record<string, unknown> = { ...item };
	let oversized = false;

	for (const field of ["title", "link", "type"] as const) {
		const value = item[field];
		if (typeof value === "string" && value.length > CONTENT_LIMITS[field]) {
			out[field] = cutToLimit(value, CONTENT_LIMITS[field]);
			oversized = true;
		}
	}

	if (!oversized) return item;

	out.link = "";
	out.oversized = true;
	return out as T & { oversized: true };
};

const LinkSchema = new Schema({
	// Unique and indexed: every public GET /brain/:shareLink looks a link up by
	// this field, which without an index meant scanning the whole collection.
	hash: { type: String, unique: true },
	userId: {
		type: mongoose.Types.ObjectId,
		ref: "user",
		required: true,
		unique: true,
	},
});

export const UserModel = mongoose.model("user", UserSchema);
export const ContentModel = mongoose.model("content", ContentSchema);
export const LinkModel = mongoose.model("link", LinkSchema);

// Mongoose builds the indexes in the background after connecting and swallows a
// failed build: the app keeps running, but nothing is logged. Without this
// listener a unique index that cannot be built (typically two links that
// already share a hash) would go unnoticed and lookups would stay unindexed.
// Only the error code is logged: the server's message for a duplicate key
// includes the duplicate value, and a share hash grants read access.
LinkModel.on("index", (err: unknown) => {
	if (!err) return;
	const { code, codeName, keyPattern } = err as {
		code?: unknown;
		codeName?: unknown;
		keyPattern?: unknown;
	};
	console.error(
		"Could not build all indexes on the links collection. The server keeps " +
			"running, but lookups by share hash are not indexed and hash " +
			"uniqueness is not enforced until this is fixed (for a duplicate key, " +
			"remove or re-issue the duplicate links) and the server is restarted.",
		{ code, codeName, keyPattern },
	);
});
