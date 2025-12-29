const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ["wallet", "accessories","electronics", "notebook", "bag", "id card/documents", "keys", "laptop","usb", "other"],
      default: "other",
    },
    type: {
      type: String,
      enum: ["lost", "found"],
      default: "lost",
    },
    status: {
      type: String,
      enum: ["open", "matched", "returned","pending"],
      default: "pending",
    },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String },
    imageUrl: { type: String }, // later when you add real upload
    whatsapp: { type: String, required: true },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);
