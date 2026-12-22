// Password-hashing helpers shared by the sign-up and sign-in handlers.
//
// bcrypt runs on libuv's thread pool (4 threads by default) and each cost-12
// hash takes ~250 ms, so this CPU is the scarcest resource an unauthenticated
// client can spend. Two things live here:
//   1. A dummy hash, so a sign-in for an unknown username does the same bcrypt
//      work as one for a real account (otherwise timing reveals which
//      usernames exist).
//   2. A small concurrency gate, so a flood of sign-ups cannot queue unbounded
//      hashing work in front of sign-ins.

import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";

export const BCRYPT_COST = 12;

let dummyHash: Promise<string> | undefined;

/**
 * A cost-12 hash of a random password nobody knows. Compared against when the
 * username does not exist. Generated once and cached; a failed attempt is not
 * cached, so the next call tries again.
 */
export const getDummyHash = (): Promise<string> => {
	dummyHash ??= bcrypt
		.hash(randomBytes(32).toString("base64url"), BCRYPT_COST)
		.catch((err: unknown) => {
			dummyHash = undefined;
			throw err;
		});
	return dummyHash;
};

/** Start the dummy hash at boot so the first unknown-user sign-in is not slower. */
export const warmDummyHash = (): void => {
	getDummyHash().catch(() => {
		// Retried on first use; nothing to do here.
	});
};

/**
 * True if the stored hash was made with a lower cost than BCRYPT_COST (or is
 * not a readable bcrypt hash). Such hashes compare much faster than cost 12.
 */
export const isWeakHash = (hash: string): boolean => {
	try {
		return bcrypt.getRounds(hash) < BCRYPT_COST;
	} catch {
		return true;
	}
};

export class GateFullError extends Error {
	constructor() {
		super("Too many hashing jobs are queued");
		this.name = "GateFullError";
	}
}

/**
 * Runs at most `maxActive` jobs at once and lets at most `maxWaiting` more
 * wait their turn. A job that arrives when both are full is rejected
 * immediately with GateFullError instead of being queued, so memory and
 * latency stay bounded however many requests arrive.
 */
export const createGate = (maxActive: number, maxWaiting: number) => {
	let active = 0;
	const waiting: Array<() => void> = [];

	const run = async <T>(job: () => Promise<T>): Promise<T> => {
		if (active < maxActive) {
			active += 1;
		} else if (waiting.length < maxWaiting) {
			// The finishing job hands its slot over, so `active` stays as it is.
			await new Promise<void>((resolve) => waiting.push(resolve));
		} else {
			throw new GateFullError();
		}

		try {
			return await job();
		} finally {
			const next = waiting.shift();
			if (next) next();
			else active -= 1;
		}
	};

	return { run };
};

// Sign-up hashing may use at most 2 of the 4 pool threads, which leaves the
// rest for sign-ins. Up to 8 more sign-ups wait (worst case ~1.25 s at cost
// 12); anything beyond that is turned away with a 503.
export const signupHashGate = createGate(2, 8);
