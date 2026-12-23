// Keep this the first import. Imports run before the rest of this file, in the
// order written, so this loads .env before any other module can read
// process.env (the Clerk SDK reads its keys from there).
import "dotenv/config";
import { randomBytes } from "node:crypto";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { clerkMiddleware, getAuth } from "@clerk/express";

import { connectDB } from "./config/db.js";
import {
	UserModel,
	ContentModel,
	LinkModel,
	flagOversizedContent,
} from "./model/content.js";
import { reqBodyContent, MAX_ITEMS_PER_USER } from "./validation/content.js";
import { userMiddleware, fetchClerkUsername } from "./middleware.js";
import { errorHandler, notFoundHandler } from "./errorHandling.js";
import { shareReadRateLimit } from "./rateLimit.js";

// Clerk only looks at its keys when a request arrives, so a missing one would
// show up as an error on every request, not at startup. Check here, before
// connecting to MongoDB. Only the names are printed, never the values.
const missingClerkKeys = ["CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY"].filter(
	(name) => !process.env[name],
);
if (missingClerkKeys.length > 0) {
	console.error(
		`Missing environment variable(s): ${missingClerkKeys.join(", ")}. Add them to backend/.env (see .env.example).`,
	);
	process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// cors() goes first so that errors raised by express.json() (malformed JSON,
// 413 payload too large) are still sent with CORS headers. Otherwise the
// browser hides the response and the user only sees a network error.
app.use(cors());
app.use(express.json());

// clerkMiddleware() below also accepts Clerk API keys, OAuth tokens and machine
// tokens, and checks those by calling Clerk's API. Left alone, any visitor could
// make this server spend Clerk calls (and Clerk's rate limit) by sending a
// made-up "Bearer ak_...", even to the public share route. Braindock only ever
// receives session tokens, which are JWTs (three dot-separated parts), so any
// other Authorization header is dropped before the SDK sees it.
// The Cookie header goes too. The SDK would also sign a request in from Clerk's
// session cookie, but the web app only ever sends the Authorization header, and
// a cookie that can sign requests in is how other sites get a browser to act
// as its owner.
const SESSION_TOKEN_HEADER = /^Bearer [\w-]+\.[\w-]+\.[\w-]+$/;
app.use((req, _res, next) => {
	if (req.headers.authorization !== undefined && !SESSION_TOKEN_HEADER.test(req.headers.authorization)) {
		delete req.headers.authorization;
	}
	delete req.headers.cookie;
	next();
});

// Checks the Clerk session token on every request and records who it belongs
// to. It does not turn anyone away: userMiddleware does that per route, so the
// public share route stays open.
app.use(clerkMiddleware());

// The share-page limit is keyed on req.ip. Behind a reverse proxy that is the
// proxy's address unless Express is told how many proxies to trust, so set
// TRUST_PROXY_HOPS to the number of proxies in front of this server (e.g. 1).
// Leave it unset when clients connect directly: trusting X-Forwarded-For
// without a proxy lets anyone pick their own IP and dodge the limit.
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS);
if (Number.isInteger(trustProxyHops) && trustProxyHops > 0) {
	app.set("trust proxy", trustProxyHops);
}

app.post("/api/v1/content", userMiddleware, async (req, res) => {
	const parsedData = reqBodyContent.safeParse(req.body);

	if (!parsedData.success) {
		return res.status(400).json({
			// The first problem, so the dialog's error toast says what to fix.
			message: parsedData.error.issues[0]?.message ?? "Incorrect format",
			errors: parsedData.error.flatten().fieldErrors,
		});
	}

	const { title, link, type } = parsedData.data;
	const userId = req.userId as string;

	try {
		// Only creating is capped. Reading and deleting stay open to accounts
		// that are already over the limit. The count and the insert are two
		// steps, so simultaneous requests can overshoot the cap by a few items.
		const savedCount = await ContentModel.countDocuments({ userId });

		if (savedCount >= MAX_ITEMS_PER_USER) {
			return res.status(409).json({
				message: `Your library is full (${MAX_ITEMS_PER_USER} saved items). Delete something to save more.`,
				limit: MAX_ITEMS_PER_USER,
			});
		}

		await ContentModel.create({
			link,
			type,
			title,
			userId,
			tags: [],
		});

		res.json({
			message: "Content added",
		});
	} catch (e: any) {
		// Duplicate key (usually unique index) e.g. link already exists
		if (e?.code === 11000) {
			return res.status(409).json({
				message: "This link is already saved.",
			});
		}

		return res.status(500).json({
			message: "Internal Server Error",
		});
	}
});

// Largest offset the paginated read endpoints accept. The database walks past
// every skipped item, so a huge offset is a cheap way to make it do a lot of
// work, and one of these endpoints is public.
const MAX_PAGE_OFFSET = 10000;

app.get("/api/v1/content", userMiddleware, async (req, res) => {
	//@ts-ignore
	const userId = req.userId as string;
	const limit = Number(req.query.limit ?? 20), offset = Number(req.query.offset ?? 0);
	if (!Number.isInteger(limit) || limit < 1 || limit > 20 || !Number.isInteger(offset) || offset < 0 || offset > MAX_PAGE_OFFSET) return res.status(400).json({ message: "Invalid pagination parameters." });
	const page = await ContentModel.find({ userId }).sort({ _id: 1 }).skip(offset).limit(limit + 1).select("title link type tags userId").lean();
	// Over-long legacy items are cut and flagged (oversized: true), not rejected.
	const hasMore = page.length > limit, content = page.slice(0, limit).map(flagOversizedContent);
	res.json({
		content,
		nextOffset: hasMore && offset + content.length <= MAX_PAGE_OFFSET ? offset + content.length : null,
	});
});

app.delete("/api/v1/content", userMiddleware, async (req, res) => {
	// An item is deleted by its link, or by its id when it has no usable link
	// (an oversized legacy item is listed with its link blanked). Either way
	// the match is scoped to the signed-in user.
	const { link, id } = req.body ?? {};
	let filter: Record<string, unknown>;
	if (typeof id === "string" && mongoose.isValidObjectId(id) && /^[0-9a-fA-F]{24}$/.test(id)) {
		filter = { _id: id, userId: req.userId as string };
	} else if (typeof link === "string" && link) {
		filter = { link, userId: req.userId as string };
	} else {
		return res.status(400).json({
			message: "A content link or id is required.",
		});
	}

	try {
		const deletedContent = await ContentModel.findOneAndDelete(filter);

		if (!deletedContent) {
			return res.status(404).json({
				message: "Saved content was not found.",
			});
		}

		return res.json({
			message: "Content deleted",
		});
	} catch {
		return res.status(500).json({
			message: "Internal Server Error",
		});
	}
});

app.post("/api/v1/brain/share", userMiddleware, async (req, res) => {
	// req.body is undefined when the request is not JSON.
	const share = req.body?.share;

	// Without this, a request with no usable body would count as "stop sharing".
	if (typeof share !== "boolean") {
		return res.status(400).json({ message: "Invalid share value." });
	}

	if (share) {
		// The public page prints the stored username, and people can rename
		// themselves in Clerk, so bring it up to date before sharing. If Clerk
		// cannot be reached, sharing goes on with the name already stored.
		try {
			const username = await fetchClerkUsername(getAuth(req).userId as string);
			await UserModel.updateOne({ _id: req.userId as string }, { username });
		} catch {
			console.error("Could not refresh the username from Clerk; keeping the stored one.");
		}

		const existingLink = await LinkModel.findOne({
			userId: req.userId as string,
		});

		if (existingLink) {
			res.json({
				hash: existingLink.hash,
			});
			return;
		}
		const hash = randomBytes(32).toString("base64url");
		await LinkModel.create({
			userId: req.userId as string,
			hash: hash,
		});

		res.json({
			hash,
		});
	} else {
		await LinkModel.deleteOne({
			userId: req.userId as string,
		});

		res.json({
			message: "Link Removed",
		});
	}
});

app.get("/api/v1/brain/:shareLink", shareReadRateLimit, async (req, res) => {
	const hash = req.params.shareLink;

	// Checked before the lookup so a rejected request costs no database work.
	const offset = Number(req.query.offset ?? 0);
	if (!Number.isInteger(offset) || offset < 0 || offset > MAX_PAGE_OFFSET) return res.status(400).json({ message: "Invalid pagination offset." });

	const link = await LinkModel.findOne({
		hash,
	});

	// Only libraries of Clerk accounts are served. An old account has no clerkId
	// and nobody can sign in to unshare it, so its link must answer exactly like
	// an unknown hash and not reveal that it once existed.
	const userInfo = link
		? await UserModel.findOne({ _id: link.userId, clerkId: { $exists: true } })
		: null;

	if (!link || !userInfo) {
		res.status(411).json({
			message: "Sorry incorrect input",
		});

		return;
	}

	const page = await ContentModel.find({ userId: link.userId }).sort({ _id: 1 }).skip(offset).limit(21).select("title link type tags").lean();
	// Over-long legacy items are cut and flagged (oversized: true), not rejected.
	const hasMore = page.length > 20, content = page.slice(0, 20).map(flagOversizedContent);

	// console.log(link);

	res.json({
		username: userInfo.username,
		content: content,
		nextOffset: hasMore && offset + content.length <= MAX_PAGE_OFFSET ? offset + content.length : null,
	});
});

// Unknown routes answer with generic JSON (see errorHandling.ts). This must
// stay after every route and before the error handler.
app.use(notFoundHandler);

app.use(errorHandler);

connectDB().then(async () => {
	// The old schema made users.username unique. Clerk enforces that now and the
	// old accounts stay in the database, so a new user whose username equals an
	// old one's would hit a duplicate-key error. Drop the index before serving.
	// Mongo error 26 (NamespaceNotFound: no users collection yet) and 27
	// (IndexNotFound: already dropped) mean there is nothing left to do.
	try {
		await UserModel.collection.dropIndex("username_1");
	} catch (e: any) {
		if (e?.code !== 26 && e?.code !== 27) {
			console.error("Could not drop the old unique index on users.username; sign-ups with a name an old account already has may fail.");
		}
	}

	app.listen(PORT, () => {
		console.log(`Server started on PORT: ${PORT}`);
	});
});
