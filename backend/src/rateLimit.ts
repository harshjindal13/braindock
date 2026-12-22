// Per-IP request limiter for unauthenticated read routes.
//
// One fixed window per client, all in process memory. Applied route by route
// (see GET /api/v1/brain/:shareLink in index.ts); it is not meant for routes
// behind userMiddleware, and it does not touch the sign-in limiter.
//
// Memory is bounded two ways:
//   - Every request first prunes expired windows. All windows have the same
//     length and are inserted in time order, so expired ones sit at the front
//     of the Map and pruning stops at the first live one (cheap, no timer).
//   - The Map never holds more than maxClients entries. If a wide flood fills
//     it with live windows, the oldest window is dropped to make room.
//
// Limits: state is per process. It resets on restart and is not shared across
// instances. req.ip is the proxy's address unless TRUST_PROXY_HOPS is set (see
// index.ts), in which case every visitor would share one budget.

import { performance } from "node:perf_hooks";
import type { NextFunction, Request, Response } from "express";

export const SHARE_RATE_LIMIT_MAX_REQUESTS = 120;
export const SHARE_RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const RATE_LIMIT_MAX_TRACKED_CLIENTS = 50_000;

type Entry = { count: number; resetAt: number };

export type RateLimitResult =
	| { allowed: true }
	| { allowed: false; retryAfterSeconds: number };

export class FixedWindowLimiter {
	private readonly entries = new Map<string, Entry>();

	constructor(
		private readonly max: number,
		private readonly windowMs: number,
		private readonly maxKeys: number,
	) {}

	/**
	 * Counts one request for `key`. `now` is a monotonic clock in milliseconds
	 * (performance.now by default, so a system clock change cannot stretch or
	 * shrink a window); pass it only in tests.
	 */
	hit(key: string, now = performance.now()): RateLimitResult {
		this.prune(now);

		let entry = this.entries.get(key);
		if (entry && entry.resetAt <= now) {
			// Only reachable if `now` ever went backwards; start a fresh window
			// and move the key to the back so the Map stays in expiry order.
			this.entries.delete(key);
			entry = undefined;
		}

		if (!entry) {
			if (this.entries.size >= this.maxKeys) this.evictOldest();
			entry = { count: 0, resetAt: now + this.windowMs };
			this.entries.set(key, entry);
		}

		if (entry.count >= this.max) {
			return {
				allowed: false,
				retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
			};
		}

		entry.count += 1;
		return { allowed: true };
	}

	/** Number of clients currently tracked (for tests and monitoring). */
	get size(): number {
		return this.entries.size;
	}

	private prune(now: number): void {
		for (const [key, entry] of this.entries) {
			if (entry.resetAt > now) break;
			this.entries.delete(key);
		}
	}

	private evictOldest(): void {
		const oldest = this.entries.keys().next();
		if (!oldest.done) this.entries.delete(oldest.value);
	}
}

/**
 * The key a client is counted under. IPv4-mapped IPv6 addresses count as their
 * IPv4 address. Other IPv6 clients usually control a whole /64, so addresses
 * are grouped by their first 64 bits: rotating addresses inside a /64 must not
 * hand out a fresh budget each time.
 */
export const clientKey = (ip: string | undefined): string => {
	if (!ip) return "unknown";

	const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(ip);
	if (mapped?.[1]) return mapped[1];
	if (!ip.includes(":") || ip.includes(".")) return ip;

	const halves = (ip.split("%")[0] ?? ip).split("::");
	if (halves.length > 2) return ip;
	const head = halves[0] ? halves[0].split(":") : [];
	const tail = halves[1] ? halves[1].split(":") : [];
	const missing = 8 - head.length - tail.length;
	if (halves.length === 2 ? missing < 1 : head.length !== 8) return ip;

	const groups = [...head, ...Array<string>(Math.max(missing, 0)).fill("0"), ...tail]
		.slice(0, 4)
		.map((group) => Number.parseInt(group, 16));
	if (groups.length !== 4 || groups.some((n) => Number.isNaN(n))) return ip;

	return `${groups.map((n) => n.toString(16)).join(":")}::/64`;
};

// Needs only req.ip, so it fits any route without changing how Express types
// that route's params.
export type RateLimitMiddleware = (
	req: Pick<Request, "ip">,
	res: Response,
	next: NextFunction,
) => void;

export const createRateLimit = (options: {
	max: number;
	windowMs: number;
	maxClients: number;
}): RateLimitMiddleware => {
	const limiter = new FixedWindowLimiter(
		options.max,
		options.windowMs,
		options.maxClients,
	);

	return (req, res, next) => {
		const result = limiter.hit(clientKey(req.ip));

		if (result.allowed) {
			next();
			return;
		}

		res.set("Retry-After", String(result.retryAfterSeconds));
		res.status(429).json({
			message: "Too many requests. Try again later.",
			retryAfterSeconds: result.retryAfterSeconds,
		});
	};
};

/** 120 requests per minute per client on the public share endpoint. */
export const shareReadRateLimit: RateLimitMiddleware = createRateLimit({
	max: SHARE_RATE_LIMIT_MAX_REQUESTS,
	windowMs: SHARE_RATE_LIMIT_WINDOW_MS,
	maxClients: RATE_LIMIT_MAX_TRACKED_CLIENTS,
});
