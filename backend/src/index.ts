import { randomBytes } from "node:crypto";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import env from "dotenv";
import { z } from "zod";
import bcrypt from "bcrypt";

import { connectDB } from "./config/db.js";
import { UserModel, ContentModel, LinkModel } from "./model/content.js";
import { reqBody, reqBodySignin } from "./validation/user.js";
import { reqBodyContent, MAX_ITEMS_PER_USER } from "./validation/content.js";
import { userMiddleware } from "./middleware.js";
import { reserveSigninAttempt, reserveSignupAttempt } from "./signinRateLimit.js";
import {
	BCRYPT_COST,
	GateFullError,
	getDummyHash,
	isWeakHash,
	signupHashGate,
	warmDummyHash,
} from "./passwordHash.js";
import { errorHandler, notFoundHandler } from "./errorHandling.js";

const app = express();
const PORT = process.env.PORT || 5000;

// cors() goes first so that errors raised by express.json() (malformed JSON,
// 413 payload too large) are still sent with CORS headers. Otherwise the
// browser hides the response and the user only sees a network error.
app.use(cors());
app.use(express.json());
env.config();

// Sign-in limits are keyed on req.ip. Behind a reverse proxy that is the
// proxy's address unless Express is told how many proxies to trust, so set
// TRUST_PROXY_HOPS to the number of proxies in front of this server (e.g. 1).
// Leave it unset when clients connect directly: trusting X-Forwarded-For
// without a proxy lets anyone pick their own IP and dodge the limits.
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS);
if (Number.isInteger(trustProxyHops) && trustProxyHops > 0) {
	app.set("trust proxy", trustProxyHops);
}

// Build the dummy hash used for unknown usernames now, not on first use.
warmDummyHash();

app.post("/api/v1/signup", async (req, res) => {
	const parsedData = reqBody.safeParse(req.body);

	if (!parsedData.success) {
		// This flattens the errors into a simple key-value object
		// const errorMessages = parsedDataWithSuccess.error.flatten().fieldErrors;

		res.status(400).json({
			message: "Incorrect format",

			// lets user know the exact reason for the error
			error: parsedData.error,
		});
		return;
	}

	const { username, password } = parsedData.data;

	// Every sign-up costs a bcrypt hash, so limit per IP before doing any.
	const gate = reserveSignupAttempt(req.ip ?? "unknown");

	if (!gate.allowed) {
		res.set("Retry-After", String(gate.retryAfterSeconds));
		return res.status(429).json({
			message: "Too many sign-up attempts. Try again later.",
			retryAfterSeconds: gate.retryAfterSeconds,
		});
	}

	// Hash BEFORE the duplicate check, even though it wastes work for a taken
	// username: skipping it would make duplicates answer faster and reveal
	// which usernames exist. The gate keeps a flood from queueing unbounded
	// hashing ahead of sign-ins.
	let hashedPassword: string;
	try {
		hashedPassword = await signupHashGate.run(() =>
			bcrypt.hash(password, BCRYPT_COST),
		);
	} catch (e) {
		if (e instanceof GateFullError) {
			res.set("Retry-After", "5");
			return res.status(503).json({
				message: "The server is busy. Try again in a few seconds.",
			});
		}
		throw e;
	}

	try {
		await UserModel.create({
			username: username,
			password: hashedPassword,
		});

		res.json({ message: "If registration can be completed, you can sign in." });
	} catch (e: any) {
		if (e?.code === 11000) {
			return res.json({
				message: "If registration can be completed, you can sign in.",
			});
		}
		return res.status(500).json({ message: "Internal Server Error" });
	}
});

app.post("/api/v1/signin", async (req, res) => {
	const parsedDataSignin = reqBodySignin.safeParse(req.body);

	if (!parsedDataSignin.success) {
		// This flattens the errors into a simple key-value object
		// const errorMessages = parsedDataSigninWithSuccess.error.flatten().fieldErrors;

		return res.status(400).json({
			// Added 400 status for bad request
			message: "Incorrect format",
			errors: parsedDataSignin.error.flatten().fieldErrors, // Cleaner for frontend
		});
	}

	const { username, password } = parsedDataSignin.data;

	// Limit BEFORE looking the user up, so existing and unknown usernames get
	// the same treatment and a 429 does not reveal that an account exists.
	const gate = reserveSigninAttempt(req.ip ?? "unknown", username);

	if (!gate.allowed) {
		res.set("Retry-After", String(gate.retryAfterSeconds));
		return res.status(429).json({
			message: "Too many sign-in attempts. Try again later.",
			retryAfterSeconds: gate.retryAfterSeconds,
		});
	}

	const user = await UserModel.findOne({ username });

	// Do one bcrypt compare whether or not the account exists. Returning early
	// for an unknown username would answer in ~1 ms against ~250 ms for a real
	// one, letting anyone enumerate usernames by timing the response.
	const storedHash = user ? (user.password as string) : await getDummyHash();
	const passwordMatch = await bcrypt.compare(password, storedHash); // password: send by the user, storedHash: hash from the db (or the dummy).

	if (!user || !passwordMatch) {
		// A legacy low-cost hash compares much faster than cost 12, which would
		// make "wrong password for an old account" distinguishable from
		// "unknown user". Pad it with a dummy compare so all failures take
		// about the same time.
		if (user && isWeakHash(storedHash)) {
			await bcrypt.compare(password, await getDummyHash());
		}

		return res.status(401).json({
			message: "Invalid username or password",
		});
	}

	gate.succeeded(); // correct password: refund the attempt

	// Best-effort upgrade of legacy low-cost hashes. The password was just
	// verified, so a failure here (database hiccup, ...) must not turn a
	// correct sign-in into an error. Log a generic line only: never the
	// password, the hash or the error object.
	if (isWeakHash(storedHash)) {
		try {
			const upgradedHash = await bcrypt.hash(password, BCRYPT_COST);
			// Match on the hash we verified so a concurrent change is not overwritten.
			await UserModel.updateOne(
				{ _id: user._id, password: storedHash },
				{ $set: { password: upgradedHash } },
			);
		} catch {
			console.error("Password hash upgrade failed; signing in anyway.");
		}
	}

	if (user || passwordMatch) {
		const token = jwt.sign(
			{
				id: user._id,
			},
			process.env.JWT_PASSWORD as string,
		);

		return res.json({
			message: "User signed in",
			token,
		});
	}
});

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

app.get("/api/v1/content", userMiddleware, async (req, res) => {
	//@ts-ignore
	const userId = req.userId as string;
	const limit = Number(req.query.limit ?? 20), offset = Number(req.query.offset ?? 0);
	if (!Number.isInteger(limit) || limit < 1 || limit > 20 || !Number.isInteger(offset) || offset < 0 || offset > 1000000) return res.status(400).json({ message: "Invalid pagination parameters." });
	const tooLong = await ContentModel.aggregate([
		{ $match: { userId: new mongoose.Types.ObjectId(userId) } }, { $sort: { _id: 1 } }, { $skip: offset }, { $limit: limit },
		{ $project: { bad: { $or: [
			{ $gt: [{ $strLenCP: { $cond: [{ $eq: [{ $type: "$title" }, "string"] }, "$title", ""] } }, 200] },
			{ $gt: [{ $strLenCP: { $cond: [{ $eq: [{ $type: "$link" }, "string"] }, "$link", ""] } }, 2048] },
			{ $gt: [{ $strLenCP: { $cond: [{ $eq: [{ $type: "$type" }, "string"] }, "$type", ""] } }, 50] },
		] } } }, { $match: { bad: true } }, { $limit: 1 }, { $project: { _id: 1 } },
	]);
	if (tooLong.length) return res.status(413).json({ message: "Library page contains oversized legacy content.", oversizedContent: true });
	const page = await ContentModel.find({ userId }).sort({ _id: 1 }).skip(offset).limit(limit + 1).select("title link type tags userId").lean();
	const hasMore = page.length > limit, content = page.slice(0, limit);
	res.json({
		content,
		nextOffset: hasMore ? offset + content.length : null,
	});
});

app.delete("/api/v1/content", userMiddleware, async (req, res) => {
	const link = req.body?.link;
	if (typeof link !== "string" || !link) {
		return res.status(400).json({
			message: "A content link is required.",
		});
	}

	try {
		const deletedContent = await ContentModel.findOneAndDelete({
			link,
			userId: req.userId as string,
		});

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
	const share = req.body.share;

	if (share) {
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

app.get("/api/v1/brain/:shareLink", async (req, res) => {
	const hash = req.params.shareLink;

	const link = await LinkModel.findOne({
		hash,
	});

	if (!link) {
		res.status(411).json({
			message: "Sorry incorrect input",
		});

		return;
	}

	const offset = Number(req.query.offset ?? 0);
	if (!Number.isInteger(offset) || offset < 0 || offset > 1000000) return res.status(400).json({ message: "Invalid pagination offset." });
	const tooLong = await ContentModel.aggregate([
		{ $match: { userId: link.userId } }, { $sort: { _id: 1 } }, { $skip: offset }, { $limit: 20 },
		{ $project: { bad: { $or: [
			{ $gt: [{ $strLenCP: { $cond: [{ $eq: [{ $type: "$title" }, "string"] }, "$title", ""] } }, 200] },
			{ $gt: [{ $strLenCP: { $cond: [{ $eq: [{ $type: "$link" }, "string"] }, "$link", ""] } }, 2048] },
			{ $gt: [{ $strLenCP: { $cond: [{ $eq: [{ $type: "$type" }, "string"] }, "$type", ""] } }, 50] },
		] } } }, { $match: { bad: true } }, { $limit: 1 }, { $project: { _id: 1 } },
	]);
	if (tooLong.length) return res.status(413).json({ message: "Shared page contains oversized legacy content.", oversizedContent: true });
	const page = await ContentModel.find({ userId: link.userId }).sort({ _id: 1 }).skip(offset).limit(21).select("title link type tags").lean();
	const hasMore = page.length > 20, content = page.slice(0, 20);

	const userInfo = await UserModel.findOne({
		_id: link.userId,
	});

	// console.log(link);

	if (!userInfo) {
		res.status(411).json({
			message: "userInfo not found, error should not ideally happen ",
		});

		return;
	}
	res.json({
		username: userInfo?.username,
		content: content,
		nextOffset: hasMore ? offset + content.length : null,
	});
});

// Unknown routes answer with generic JSON (see errorHandling.ts). This must
// stay after every route and before the error handler.
app.use(notFoundHandler);

app.use(errorHandler);

connectDB().then(() => {
	app.listen(PORT, () => {
		console.log(`Server started on PORT: ${PORT}`);
	});
});
