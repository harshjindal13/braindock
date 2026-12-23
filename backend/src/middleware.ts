import { clerkClient, getAuth } from "@clerk/express";
import type { NextFunction, Request, Response } from "express";

import { UserModel } from "./model/content.js";

// What the public share page shows for someone with no Clerk username. Never
// the email address or the real name: anyone with the link can read it.
const FALLBACK_USERNAME = "Braindock user";

export const fetchClerkUsername = async (clerkId: string): Promise<string> => {
	try {
		const user = await clerkClient.users.getUser(clerkId);
		return user.username || FALLBACK_USERNAME;
	} catch (e: any) {
		// A Clerk API error carries the HTTP status Clerk answered with, and
		// errorHandler would reuse it as ours. A 401 from Clerk (say a wrong secret
		// key) would then sign the person out, so rethrow without it and let it end
		// as the generic 500. The status stays in the message for the log.
		throw new Error(`Could not read the user from Clerk (status ${e?.status ?? "none"}).`);
	}
};

// Finds the MongoDB row for a Clerk user and creates it the first time we see
// them. Saved content and share links point at this row's _id, not at the Clerk id.
const findOrCreateUserId = async (clerkId: string): Promise<string> => {
	const existing = await UserModel.findOne({ clerkId }, "_id").lean();
	if (existing) return String(existing._id);

	const username = await fetchClerkUsername(clerkId);

	try {
		const created = await UserModel.create({ clerkId, username });
		return String(created._id);
	} catch (e: any) {
		// Two first requests can both miss the lookup above. The unique index on
		// clerkId lets only one insert win, and the other one uses that row.
		if (e?.code !== 11000) throw e;

		const winner = await UserModel.findOne({ clerkId }, "_id").lean();
		if (!winner) throw e;
		return String(winner._id);
	}
};

export const userMiddleware = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	// clerkMiddleware() in index.ts has already checked the token, so this only
	// reads its verdict. A missing, malformed, expired or wrongly signed token
	// all come out as "no user id".
	const { userId: clerkId } = getAuth(req);

	if (!clerkId) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	// No try/catch on purpose: Express 5 passes a rejected promise to errorHandler,
	// which answers 500. A Clerk or database outage must not look like a bad
	// token, or the app would sign everyone out.
	req.userId = await findOrCreateUserId(clerkId);
	next();
};
