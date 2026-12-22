import { z } from "zod";

export const reqBody = z.object({
	username: z
		.string()
		.min(3, "Username must be atleast 3 char")
		.max(100, "Username must be atmost 100 char"),
	// bcrypt only reads the first 72 bytes, so a longer password adds no
	// strength. The character set below is ASCII, so 72 chars is 72 bytes.
	password: z
		.string()
		.max(72, "Password must be atmost 72 char")
		.regex(
			/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$#!%*?&]{8,}$/,
			"Password must contain uppercase, lowercase, numbers, and special characters",
		),
});

export const reqBodySignin = z.object({
	username: z
		.string()
		.min(3, "Username must be atlest 3 char")
		.max(100, "Username must be atmost 100 char"),
	// Looser than sign-up on purpose: an account made before the 72-char cap may
	// have a longer password and must still be able to sign in. 256 only stops
	// absurdly large bodies from reaching bcrypt.
	password: z
		.string()
		.min(
			8,
			"Password must contain uppercase, lowercase, numbers, and special characters",
		)
		.max(256, "Password must be atmost 256 char"),
});
