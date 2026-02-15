import mongoose from "mongoose";

const ContentSchema = new mongoose.Schema(
  {
    publicId: { type: String, unique: true, index: true, required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    type: { type: String, enum: ["text", "file"], required: true },
    text: { type: String },
    filePath: { type: String },
    fileName: { type: String },
    mimeType: { type: String },
    size: { type: Number },
    passwordHash: { type: String },
    oneTime: { type: Boolean, default: false },
    maxViews: { type: Number },
    views: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "EXPIRED"],
      default: "PENDING",
      index: true
    },
    expiresAt: { type: Date, required: true, index: true }
  },
  { timestamps: true }
);

export const Content = mongoose.model("Content", ContentSchema);
