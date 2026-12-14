const mongoose = require("mongoose");

// User profile mirrors the Firebase Auth account (firebaseUid links the two).
// Role drives role-based access control across the REST API.
const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    role: {
      type: String,
      enum: ["tenant", "owner", "admin"],
      default: "tenant",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
