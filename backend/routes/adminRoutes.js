const express = require("express");
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");

const Property = require("../models/Property");
const Booking = require("../models/Booking");
const User = require("../models/User");

const { protect, authorize } = require("../middleware/authMiddleware");
const notify = require("../utils/notify");

const router = express.Router();

// All routes in this file are ADMIN only
router.use(protect, authorize("admin"));


// ======================================================
// GET /api/admin/listings/pending
// Get properties waiting for verification
// ======================================================
router.get(
  "/listings/pending",
  asyncHandler(async (req, res) => {
    const listings = await Property.find({
      "verification.status": "pending",
    })
      .populate("owner", "name email")
      .sort({ createdAt: 1 });

    res.json(listings);
  })
);


// ======================================================
// GET /api/admin/listings
// Get ALL properties
// ======================================================
router.get(
  "/listings",
  asyncHandler(async (req, res) => {
    const listings = await Property.find()
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.json(listings);
  })
);


// ======================================================
// PUT /api/admin/listings/:id/verify
// Verify or reject a property
// ======================================================
router.put(
  "/listings/:id/verify",
  asyncHandler(async (req, res) => {
    const { decision, rejectionReason } = req.body;

    if (!["verified", "rejected"].includes(decision)) {
      return res.status(400).json({
        message: "Decision must be verified or rejected",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    property.verification = {
      status: decision,
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
      rejectionReason:
        decision === "rejected"
          ? rejectionReason
          : undefined,
    };

    await property.save();

    notify(
      property.owner,
      `Your listing "${property.title}" was ${decision}`
    );

    res.json(property);
  })
);


// ======================================================
// DELETE /api/admin/listings/:id
// Admin can delete ANY property
// ======================================================
router.delete(
  "/listings/:id",
  asyncHandler(async (req, res) => {

    console.log("ADMIN DELETE REQUEST RECEIVED");
    console.log("Property ID:", req.params.id);
    console.log("Admin ID:", req.user?._id);

    // Check MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    // Find property
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Delete property
    await Property.findByIdAndDelete(req.params.id);

    console.log("PROPERTY DELETED:", property.title);

    res.json({
      message: "Property deleted successfully",
      deletedProperty: property.title,
    });
  })
);


// ======================================================
// GET /api/admin/dashboard
// Dashboard statistics
// ======================================================
router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {

    const [
      totalListings,
      verified,
      pending,
      rejected,
      totalBookings,
      occupancyAgg,
      priceByCity,
    ] = await Promise.all([

      Property.countDocuments(),

  Property.countDocuments({
    "verification.status": "verified",
  }),

  Property.countDocuments({
    "verification.status": "pending",
  }),

  Property.countDocuments({
    "verification.status": "rejected",
  }),

  // Count only approved bookings
  Booking.countDocuments({
    status: "approved",
  }),

      Property.aggregate([
        {
          $match: {
            "verification.status": "verified",
          },
        },
        {
          $group: {
            _id: "$availability.isAvailable",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      Property.aggregate([
        {
          $match: {
            "verification.status": "verified",
          },
        },
        {
          $group: {
            _id: "$address.city",
            avgPrice: {
              $avg: "$price",
            },
            listings: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            listings: -1,
          },
        },
        {
          $limit: 10,
        },
      ]),
    ]);

    const occupied =
      occupancyAgg.find((o) => o._id === false)?.count || 0;

    const vacant =
      occupancyAgg.find((o) => o._id === true)?.count || 0;

    const occupancyRate =
      verified > 0
        ? Math.round((occupied / verified) * 100)
        : 0;

    res.json({
      totalListings,
      verified,
      pending,
      rejected,
      totalBookings,
      occupancyRate,
      occupied,
      vacant,
      priceTrendsByCity: priceByCity,
    });
  })
);


// ======================================================
// PUT /api/admin/users/:id/role
// Change user role
// ======================================================
router.put(
  "/users/:id/role",
  asyncHandler(async (req, res) => {

    const { role } = req.body;

    if (!["tenant", "owner", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);
  })
);


module.exports = router;