const express = require("express");
const asyncHandler = require("express-async-handler");
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");

const router = express.Router();

// GET /api/auth/me — return (or auto-create) the caller's profile
router.get(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    res.json(req.user);
  })
);

// PUT /api/auth/me — update name/phone, or request owner role
router.put(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    const { name, phone, requestRole } = req.body;
    if (name) req.user.name = name;
    if (phone) req.user.phone = phone;
    // Tenants can self-upgrade to "owner" to list properties.
    // Only an existing admin can grant the "admin" role (see admin routes).
    if (requestRole === "owner") req.user.role = "owner";
    await req.user.save();
    res.json(req.user);
  })
);

module.exports = router;
