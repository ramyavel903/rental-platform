const express = require("express");
const asyncHandler = require("express-async-handler");
const Property = require("../models/Property");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const { uploadToFirebase } = require("../utils/storage");

const router = express.Router();


// =====================================================
// GET /api/properties
// Public search & filter
// =====================================================

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const {
      q,
      city,
      minPrice,
      maxPrice,
      propertyType,
      bedrooms,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {
      "verification.status": "verified",
      "availability.isAvailable": true,
    };

    if (q) {
      filter.$text = { $search: q };
    }

    if (city) {
      filter["address.city"] = new RegExp(city, "i");
    }

    if (propertyType) {
      filter.propertyType = propertyType;
    }

    if (bedrooms) {
      filter.bedrooms = Number(bedrooms);
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    const skip =
      (Number(page) - 1) * Number(limit);

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),

      Property.countDocuments(filter),
    ]);

    res.json({
      properties,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  })
);

/* ==========================================
   GET /api/properties/location-search
   Search existing MongoDB property listings
========================================== */

router.get(
  "/location-search",
  asyncHandler(async (req, res) => {
    const city = String(req.query.city || "").trim();

    if (!city) {
      return res.status(400).json({
        found: false,
        message: "Please enter a city name.",
        properties: []
      });
    }

    const escapedCity = city.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const properties = await Property.find({
      "address.city": {
        $regex: `^${escapedCity}$`,
        $options: "i"
      },
      "verification.status": "verified",
      "availability.isAvailable": true
    })
      .select(
        "title address price propertyType bedrooms bathrooms images"
      )
      .limit(10);

    return res.json({
      found: properties.length > 0,
      message: properties.length > 0
        ? `Found ${properties.length} available verified property listing(s) in ${city}.`
        : `Sorry, no verified and available properties are listed in ${city}.`,
      properties
    });
  })
);

// =====================================================
// GET /api/properties/mine
// Owner's own listings
// =====================================================

router.get(
  "/mine",
  protect,
  authorize("owner", "admin"),
  asyncHandler(async (req, res) => {
    const properties = await Property.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    res.json(properties);
  })
);


// =====================================================
// GET /api/properties/:id
// Get single property
// =====================================================

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const property = await Property.findById(
      req.params.id
    ).populate("owner", "name email phone");

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    await Property.updateOne(
      { _id: req.params.id },
      { $inc: { "stats.views": 1 } }
    );

    property.stats.views += 1;

    res.json(property);
  })
);


// =====================================================
// POST /api/properties
// Owner creates a new property
// =====================================================

router.post(
  "/",
  protect,
  authorize("owner", "admin"),
  asyncHandler(async (req, res) => {

    console.log("====================================");
    console.log("ADD PROPERTY REQUEST");
    console.log("====================================");

    console.log("Logged-in owner:");
    console.log(req.user);

    console.log("Owner verification received:");
    console.log(req.body.ownerVerification);

    console.log(
      "Owner name from form:",
      req.body.ownerVerification?.ownerName
    );

    /*
      Get owner name.

      First try:
      req.body.ownerVerification.ownerName

      If that is missing, try:
      req.body.ownerName

      If that is also missing, use:
      req.user.name
    */

    const ownerName =
      req.body.ownerVerification?.ownerName ||
      req.body.ownerName ||
      req.user.name;

    console.log("FINAL OWNER NAME:", ownerName);


    // Safety check
    if (!ownerName) {
      return res.status(400).json({
        message:
          "Owner name is required. Please enter the owner's name.",
      });
    }


    // Create property
    const property = await Property.create({

      title: req.body.title,

      description: req.body.description,

      propertyType: req.body.propertyType,

      price: Number(req.body.price),

      bedrooms: Number(req.body.bedrooms),

      bathrooms: Number(req.body.bathrooms),

      areaSqft: Number(req.body.areaSqft),

      amenities: req.body.amenities || [],

      address: req.body.address,

      owner: req.user._id,


      // ==========================================
      // OWNER VERIFICATION
      // ==========================================

      ownerVerification: {

        ownerName: ownerName,

        governmentIdType:
          req.body.ownerVerification?.governmentIdType ||
          undefined,

        governmentIdNumber:
          req.body.ownerVerification?.governmentIdNumber ||
          undefined,

        propertyDocumentType:
          req.body.ownerVerification?.propertyDocumentType ||
          undefined,

        propertyDocumentNumber:
          req.body.ownerVerification?.propertyDocumentNumber ||
          undefined,

      },

    });


    console.log("PROPERTY CREATED SUCCESSFULLY:");
    console.log(property._id);


    res.status(201).json(property);
  })
);


// =====================================================
// POST /api/properties/:id/images
// Upload property photos
// =====================================================

router.post(
  "/:id/images",
  protect,
  authorize("owner", "admin"),
  upload.array("images", 8),
  asyncHandler(async (req, res) => {

    const property = await Property.findById(
      req.params.id
    );

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    if (
      String(property.owner) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not your listing",
      });
    }

    const urls = await Promise.all(
      (req.files || []).map((f) =>
        uploadToFirebase(
          f.buffer,
          f.originalname,
          "properties"
        )
      )
    );

    property.images.push(...urls);

    await property.save();

    res.json(property);
  })
);


// =====================================================
// POST /api/properties/:id/verification-documents
// Upload owner verification documents
// =====================================================

router.post(
  "/:id/verification-documents",
  protect,
  authorize("owner", "admin"),

  upload.fields([
    {
      name: "governmentIdDocument",
      maxCount: 1,
    },
    {
      name: "propertyDocument",
      maxCount: 1,
    },
  ]),

  asyncHandler(async (req, res) => {

    const property = await Property.findById(
      req.params.id
    );

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    if (
      String(property.owner) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not your listing",
      });
    }


    const governmentIdFile =
      req.files?.governmentIdDocument?.[0];

    const propertyDocumentFile =
      req.files?.propertyDocument?.[0];


    // Government ID
    if (governmentIdFile) {

      const governmentIdUrl =
        await uploadToFirebase(
          governmentIdFile.buffer,
          governmentIdFile.originalname,
          "verification/government-id"
        );

      property.ownerVerification.governmentIdDocument =
        governmentIdUrl;
    }


    // Property document
    if (propertyDocumentFile) {

      const propertyDocumentUrl =
        await uploadToFirebase(
          propertyDocumentFile.buffer,
          propertyDocumentFile.originalname,
          "verification/property-documents"
        );

      property.ownerVerification.propertyDocument =
        propertyDocumentUrl;
    }


    // New document submission requires admin verification
    if (req.user.role !== "admin") {

      property.verification.status = "pending";

      property.verification.reviewedBy = undefined;

      property.verification.reviewedAt = undefined;

      property.verification.rejectionReason = undefined;
    }


    await property.save();


    res.json({
      message:
        "Verification documents uploaded successfully",

      property,
    });
  })
);


// =====================================================
// PUT /api/properties/:id
// Owner edits property
// =====================================================

router.put(
  "/:id",
  protect,
  authorize("owner", "admin"),
  asyncHandler(async (req, res) => {

    const property = await Property.findById(
      req.params.id
    );

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    if (
      String(property.owner) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not your listing",
      });
    }


    Object.assign(property, req.body);


    if (req.user.role !== "admin") {
      property.verification.status = "pending";
    }


    await property.save();

    res.json(property);
  })
);


// =====================================================
// DELETE /api/properties/:id
// Delete property
// =====================================================

router.delete(
  "/:id",
  protect,
  authorize("owner", "admin"),
  asyncHandler(async (req, res) => {

    const property = await Property.findById(
      req.params.id
    );

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    if (
      String(property.owner) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "Not your listing",
      });
    }


    await property.deleteOne();


    res.json({
      message: "Property removed",
    });
  })
);


module.exports = router;