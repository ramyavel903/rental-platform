const express = require("express");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Property = require("../models/Property");
const { protect, authorize } = require("../middleware/authMiddleware");
const notify = require("../utils/notify");

const router = express.Router();

// POST /api/bookings — tenant requests a viewing/lease slot
router.post(
  "/",
  protect,
  authorize("tenant", "owner", "admin"),
  asyncHandler(async (req, res) => {
    const { propertyId, requestedDate, type = "viewing", message } = req.body;
    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: "Property not found" });
    if (!property.availability.isAvailable) {
      return res.status(409).json({ message: "Property is no longer available" });
    }

    const booking = await Booking.create({
      property: property._id,
      tenant: req.user._id,
      owner: property.owner,
      type,
      requestedDate,
      message,
    });

    property.stats.bookingRequests += 1;
    await property.save();
    notify(property.owner, `New ${type} request for "${property.title}"`);

    res.status(201).json(booking);
  })
);

// GET /api/bookings/mine — bookings the current user made as a tenant
router.get(
  "/mine",
  protect,
  asyncHandler(async (req, res) => {
    const bookings = await Booking.find({ tenant: req.user._id })
      .populate("property", "title address price images")
      .sort({ createdAt: -1 });
    res.json(bookings);
  })
);

// GET /api/bookings/received — booking requests on properties the user owns
router.get(
  "/received",
  protect,
  authorize("owner", "admin"),
  asyncHandler(async (req, res) => {
    const bookings = await Booking.find({ owner: req.user._id })
      .populate("property", "title address price")
      .populate("tenant", "name email phone")
      .sort({ createdAt: -1 });
    res.json(bookings);
  })
);

// PUT /api/bookings/:id/respond — owner approves or rejects
// Uses an atomic findOneAndUpdate guarded by status:"pending" so that if two
// approvals for overlapping/duplicate requests race, only the first commits —
// this is the conflict-free "locking mechanism" preventing double-booking.
router.put(
  "/:id/respond",
  protect,
  authorize("owner", "admin"),
  asyncHandler(async (req, res) => {
    const { decision } = req.body; // "approved" | "rejected"
    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ message: "decision must be approved or rejected" });
    }

    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id, status: "pending" },
      { status: decision, respondedAt: new Date() },
      { new: true }
    );
    if (!booking) {
      return res.status(409).json({ message: "Booking already handled or not found" });
    }

    if (decision === "approved" && booking.type === "lease") {
      // Lock the property atomically so no other lease booking can be approved concurrently.
      const property = await Property.findOneAndUpdate(
        { _id: booking.property, "availability.isAvailable": true },
        { "availability.isAvailable": false },
        { new: true }
      );
      if (!property) {
        // Someone else already locked it first — roll back this approval.
        booking.status = "rejected";
        await booking.save();
        return res.status(409).json({ message: "Property was just booked by another request" });
      }
      // Auto-reject other pending requests for the same property to avoid conflicts.
      await Booking.updateMany(
        { property: booking.property, status: "pending", _id: { $ne: booking._id } },
        { status: "rejected", respondedAt: new Date() }
      );
    }

    notify(booking.tenant, `Your booking request was ${decision}`);
    res.json(booking);
  })
);

// PUT /api/bookings/:id/cancel — tenant cancels their own pending request
router.put(
  "/:id/cancel",
  protect,
  asyncHandler(async (req, res) => {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, tenant: req.user._id, status: "pending" },
      { status: "cancelled" },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or not cancellable",
      });
    }

    res.json(booking);
  })
);


// DELETE /api/bookings/:id — delete a cancelled booking
router.delete(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    console.log("DELETE BOOKING REQUEST");
    console.log("Booking ID:", req.params.id);
    console.log("Current User:", req.user._id);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking record not found",
      });
    }

    console.log("Booking tenant:", booking.tenant);
    console.log("Booking status:", booking.status);

    // Only the tenant who created it can delete it
    if (String(booking.tenant) !== String(req.user._id)) {
      return res.status(403).json({
        message: "You are not allowed to delete this booking",
      });
    }

    // Only cancelled bookings can be deleted
    if (booking.status !== "cancelled") {
      return res.status(400).json({
        message: "Only cancelled bookings can be deleted",
      });
    }

    await booking.deleteOne();

    console.log("BOOKING DELETED:", booking._id);

    res.json({
      message: "Cancelled booking deleted successfully",
    });
  })
);

module.exports = router;