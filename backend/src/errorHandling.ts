import type { ErrorRequestHandler, RequestHandler } from "express";

// Anything a client can influence must not reach the logs as-is: a body-parser
// SyntaxError message embeds a piece of the raw request body (which can be a
// password), and a newline in it would let a caller forge extra log lines.
// So 4xx errors are logged as one fixed line, and the message-derived text of
// 5xx errors is flattened to a single line first.

// C0 and C1 control characters (newline, tab, ESC, ...) and the Unicode line
// and paragraph separators.
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g;
// The same set without "\n", for stack frames, which really are multi-line.
const CONTROL_CHARS_KEEP_NEWLINE = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u2028\u2029]+/g;

const toText = (value: unknown): string => {
	try {
		return String(value);
	} catch {
		return "[unprintable]";
	}
};

const oneLine = (value: unknown, maxLength: number): string =>
	toText(value).replace(CONTROL_CHARS, " ").slice(0, maxLength);

/** The error status Express should answer with: err.status, then
    err.statusCode, when in the 4xx/5xx range; otherwise 500. */
export const getErrorStatus = (err: any): number =>
	[err?.status, err?.statusCode].find(
		(code) => typeof code === "number" && code >= 400 && code < 600,
	) ?? 500;

/** What to log for an error that is answered with `status`. */
export const describeErrorForLog = (err: any, status: number): string => {
	const name = oneLine(err?.name ?? "Error", 64);

	if (status < 500) {
		// Name and status only. The message and the body are never logged.
		return `Rejected request: ${name} (${status})`;
	}

	const message = oneLine(err?.message ?? err, 500);
	const stack = typeof err?.stack === "string" ? err.stack : "";
	const header = `${err?.name}: ${err?.message}`;

	// V8 builds the stack as "<name>: <message>" followed by "    at ..." frame
	// lines. Drop the first part (it holds the message, now logged flattened
	// above) and keep the frames. If the stack does not start that way, keep
	// only lines shaped like frames.
	const frames = stack.startsWith(header)
		? stack.slice(header.length)
		: stack
				.split("\n")
				.filter((line: string) => /^ {4}at /.test(line))
				.map((line: string) => `\n${line}`)
				.join("");

	return `${name}: ${message}${frames.replace(CONTROL_CHARS_KEEP_NEWLINE, " ")}`;
};

// Unknown routes get the same generic JSON as other errors, not Express's
// default HTML page. Register it after every route and before errorHandler.
export const notFoundHandler: RequestHandler = (_req, res) => {
	res.status(404).json({ message: "Not found" });
};

// Final error handler: without it Express's default handler puts err.stack
// in the response whenever NODE_ENV is not "production". Reply with a generic
// JSON message instead and log through describeErrorForLog.
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
	if (res.headersSent) {
		return next(err);
	}

	// Use err.status, then err.statusCode, when in the 4xx/5xx range; else 500.
	const status = getErrorStatus(err);

	if (req.app.get("env") !== "test") {
		try {
			const line = describeErrorForLog(err, status);

			if (status < 500) {
				console.warn(line);
			} else {
				console.error(line);
			}
		} catch {
			// A failure while describing the error must not cost the response.
		}
	}

	res.status(status).json({
		message: status < 500 ? "Invalid request" : "Internal Server Error",
	});
};
