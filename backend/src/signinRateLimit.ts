// Sign-in attempt limiter.
//
// Three fixed-window counters, all in process memory:
//   - per (client IP + username): stops guessing one account from one machine
//   - per client IP:              stops password spraying over many usernames
//   - per username (any IP):      a higher backstop for distributed guessing
//
// There is deliberately no single global counter: one client could use it to
// lock every user out of signing in.
//
// How it is used (see the signin handler):
//   1. reserveSigninAttempt() runs BEFORE the user lookup, so existing and
//      unknown usernames get exactly the same treatment (no 429-vs-401 oracle).
//   2. An allowed attempt is counted immediately, before any await. That keeps
//      concurrent requests from all passing the check before the first one
//      fails. A blocked request is not counted, so it cannot extend a lockout.
//   3. A correct password calls succeeded(), which refunds the attempt, so
//      only failures consume budget and a user who signs in correctly is not
//      penalised by their own earlier typos once they get through.
//
// Limits: state is per process. It resets on restart and is not shared across
// instances. If the app runs behind a reverse proxy, set TRUST_PROXY_HOPS so
// req.ip is the real client and not the proxy (see index.ts).

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP_AND_USER = 5;
const MAX_PER_IP = 30;
const MAX_PER_USER = 50;
// Bound memory. Each IP can create at most MAX_PER_IP keys per window, so this
// is only reached by a wide distributed flood.
const MAX_KEYS_PER_COUNTER = 50_000;

type Entry = { count: number; resetAt: number };

class Counter {
	private readonly entries = new Map<string, Entry>();

	constructor(private readonly limit: number) {}

	/** Milliseconds until this key may try again, or 0 if it is not blocked. */
	blockedFor(key: string, now: number): number {
		const entry = this.entries.get(key);
		if (!entry || now >= entry.resetAt) return 0;
		return entry.count >= this.limit ? entry.resetAt - now : 0;
	}

	add(key: string, now: number): void {
		const entry = this.entries.get(key);
		if (!entry || now >= entry.resetAt) {
			this.prune(now);
			this.entries.set(key, { count: 1, resetAt: now + WINDOW_MS });
			return;
		}
		entry.count += 1;
	}

	refund(key: string, now: number): void {
		const entry = this.entries.get(key);
		if (!entry || now >= entry.resetAt) return;
		entry.count -= 1;
		if (entry.count <= 0) this.entries.delete(key);
	}

	clear(key: string): void {
		this.entries.delete(key);
	}

	private prune(now: number): void {
		if (this.entries.size < MAX_KEYS_PER_COUNTER) return;
		for (const [key, entry] of this.entries) {
			if (now >= entry.resetAt) this.entries.delete(key);
		}
		// Still full: drop the oldest entries (Map keeps insertion order).
		for (const key of this.entries.keys()) {
			if (this.entries.size < MAX_KEYS_PER_COUNTER) break;
			this.entries.delete(key);
		}
	}
}

const perIpAndUser = new Counter(MAX_PER_IP_AND_USER);
const perIp = new Counter(MAX_PER_IP);
const perUser = new Counter(MAX_PER_USER);

export type SigninGate =
	| { allowed: true; succeeded: () => void }
	| { allowed: false; retryAfterSeconds: number };

export const reserveSigninAttempt = (
	ip: string,
	username: string,
	now = Date.now(),
): SigninGate => {
	// "\0" cannot appear in a validated username, so keys cannot collide.
	const pairKey = `${ip}\0${username}`;

	const wait = Math.max(
		perIp.blockedFor(ip, now),
		perIpAndUser.blockedFor(pairKey, now),
		perUser.blockedFor(username, now),
	);
	if (wait > 0) {
		return { allowed: false, retryAfterSeconds: Math.ceil(wait / 1000) };
	}

	perIp.add(ip, now);
	perIpAndUser.add(pairKey, now);
	perUser.add(username, now);

	let settled = false;
	return {
		allowed: true,
		succeeded: () => {
			if (settled) return;
			settled = true;
			const at = Date.now();
			perIp.refund(ip, at);
			perUser.refund(username, at);
			// A correct password also forgives this IP's earlier typos for this
			// account. It cannot reset anyone else's counters.
			perIpAndUser.clear(pairKey);
		},
	};
};
