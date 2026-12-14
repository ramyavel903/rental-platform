const { admin } = require("../config/firebase");
const User = require("../models/User");

// Verifies the Firebase ID token sent as "Authorization: Bearer <token>",
// then attaches the matching MongoDB user profile (with role) to req.user.
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = await admin.auth().verifyIdToken(token);
    let user = await User.findOne({ firebaseUid: decoded.uid });

    if (!user) {
      // First request after Firebase sign-up: auto-provision a profile
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name || decoded.email.split("@")[0],
        email: decoded.email,
        role: "tenant",
      });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth error:", err.message);
    res.status(401).json({ message: "Not authorized, invalid or expired token" });
  }
};

// Role-based access control: usage -> authorize("owner", "admin")
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: `Forbidden: requires role ${roles.join(" or ")}` });
  }
  next();
};

module.exports = { protect, authorize };
