const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: { type: String, required: false },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local"
    },
    name: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
