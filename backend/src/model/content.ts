import mongoose, { model, Schema } from "mongoose";

const UserSchema = new Schema({
	username: { type: String, unique: true },
	password: { type: String },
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

const LinkSchema = new Schema({
	hash: String,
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
