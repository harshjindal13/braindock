const WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_MAX_ATTEMPTS = 2000;

// A process-wide budget avoids trusting X-Forwarded-For and does not let a
// caller reserve or lock a particular username. Set SIGNIN_MAX_ATTEMPTS for
// the expected traffic of this deployment.
const configuredMax = Number(process.env.SIGNIN_MAX_ATTEMPTS);
const maxAttempts =
	Number.isSafeInteger(configuredMax) && configuredMax > 0
		? configuredMax
		: DEFAULT_MAX_ATTEMPTS;

let windowStartedAt = Date.now();
let attempts = 0;

export const allowSigninAttempt = (now = Date.now()): boolean => {
	if (now - windowStartedAt >= WINDOW_MS || now < windowStartedAt) {
		windowStartedAt = now;
		attempts = 0;
	}

	if (attempts >= maxAttempts) {
		return false;
	}

	attempts += 1;
	return true;
};