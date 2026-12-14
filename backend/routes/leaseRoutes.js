const express = require("express");
const asyncHandler = require("express-async-handler");
const Lease = require("../models/Lease");
const Booking = require("../models/Booking");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const { uploadToFirebase } = require("../utils/storage");
const notify = require("../utils/notify");

const router = express.Router();

// POST /api/leases — owner uploads the lease document for an approved booking
router.post(
  "/",
  protect,
  upload.single("document"),
  asyncHandler(async (req, res) => {
    const { bookingId, leaseStart, leaseEnd } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (String(booking.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Only the property owner can upload the lease" });
    }
    if (!req.file) return res.status(400).json({ message: "Lease document file required" });

    // Securely stored in Firebase Cloud Storage — only the URL is persisted in MongoDB.
    const documentUrl = await uploadToFirebase(req.file.buffer, req.file.originalname, "leases");

    const lease = await Lease.create({
      booking: booking._id,
      property: booking.property,
      tenant: booking.tenant,
      owner: booking.owner,
      documentUrl,
      leaseStart,
      leaseEnd,
    });

    notify(booking.tenant, "A lease document is ready for your e-signature");
    res.status(201).json(lease);
  })
);

// PUT /api/leases/:id/sign — tenant or owner e-signs
router.put(
  "/:id/sign",
  protect,
  asyncHandler(async (req, res) => {
    const lease = await Lease.findById(req.params.id);
    if (!lease) return res.status(404).json({ message: "Lease not found" });

    if (String(lease.tenant) === String(req.user._id)) {
      lease.signatures.tenantSigned = true;
      lease.signatures.tenantSignedAt = new Date();
    } else if (String(lease.owner) === String(req.user._id)) {
      lease.signatures.ownerSigned = true;
      lease.signatures.ownerSignedAt = new Date();
    } else {
      return res.status(403).json({ message: "Not a party to this lease" });
    }

    if (lease.signatures.tenantSigned && lease.signatures.ownerSigned) {
      lease.status = "active";
      notify(lease.tenant, "Lease fully signed and active");
      notify(lease.owner, "Lease fully signed and active");
    }

    await lease.save();
    res.json(lease);
  })
);

// GET /api/leases/mine — all leases for the current user (tenant or owner)
router.get(
  "/mine",
  protect,
  asyncHandler(async (req, res) => {

    console.log("LEASES - CURRENT USER:", req.user._id);
    console.log("LEASES - CURRENT USER EMAIL:", req.user.email);

    const leases = await Lease.find({
      $or: [
        { tenant: req.user._id },
        { owner: req.user._id },
      ],
    }).populate("property", "title address");

    res.json(leases);
  })
);

module.exports = router;
