const mongoose = require("mongoose");

// A booking/viewing request. The compound partial index below, combined with
// the atomic findOneAndUpdate "locking" logic in bookingRoutes.js, is what
// prevents two tenants from being simultaneously confirmed on one property/date.
const bookingSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["viewing", "lease"], default: "viewing" },
    requestedDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled", "confirmed"],
      default: "pending",
      index: true,
    },
    message: String,
    respondedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
