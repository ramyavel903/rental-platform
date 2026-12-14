const mongoose = require("mongoose");

// Lease documents are stored in Firebase Cloud Storage; only the secure URL
// and e-signature metadata live in MongoDB.
const leaseSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    documentUrl: { type: String, required: true },
    leaseStart: Date,
    leaseEnd: Date,
    signatures: {
      tenantSigned: { type: Boolean, default: false },
      tenantSignedAt: Date,
      ownerSigned: { type: Boolean, default: false },
      ownerSignedAt: Date,
    },
    status: {
      type: String,
      enum: ["awaiting_signatures", "active", "expiring_soon", "expired"],
      default: "awaiting_signatures",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lease", leaseSchema);
