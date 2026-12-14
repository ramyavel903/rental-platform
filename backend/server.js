require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

require("./config/firebase"); // initializes Firebase Admin (Auth + Cloud Storage)

const authRoutes = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const leaseRoutes = require("./routes/leaseRoutes");
const adminRoutes = require("./routes/adminRoutes");

connectDB();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());


const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/leases", leaseRoutes);
app.use("/api/admin", adminRoutes);

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(res.statusCode && res.statusCode !== 200 ? res.statusCode : 500).json({
    message: err.message || "Server error",
  });
});

app.get("/api/location/verify", async (req, res) => {
  const address = String(req.query.address || "").trim();

  if (!address) {
    return res.status(400).json({
      found: false,
      message: "Please enter a property address."
    });
  }

  try {
    const url = new URL(
      "https://nominatim.openstreetmap.org/search"
    );

    url.searchParams.set("q", address);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");

    const response = await fetch(url, {
      headers: {
        "User-Agent": "RentalPropertyPlatform/1.0 (your-contact-email)"
      }
    });

    if (!response.ok) {
      throw new Error("Location service unavailable");
    }

    const results = await response.json();

    if (results.length === 0) {
      return res.json({
        found: false,
        message:
          "I couldn't find this address on OpenStreetMap. Please check the address."
      });
    }

    const place = results[0];

    return res.json({
      found: true,
      message:
        "This address was found on OpenStreetMap. The map location is approximate and does not verify that the property physically exists.",
      location: place.display_name,
      latitude: place.lat,
      longitude: place.lon,
      mapUrl:
        `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=16/${place.lat}/${place.lon}`
    });
  } catch (error) {
    console.error("Location verification error:", error);

    return res.status(502).json({
      found: false,
      message:
        "Location checking is temporarily unavailable. Please try again later."
    });
  }
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
