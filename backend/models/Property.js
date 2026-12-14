const mongoose = require("mongoose");

// Flexible schema for rental property listings.
// MongoDB allows different properties to have different
// amenities, images and verification information.

const propertySchema = new mongoose.Schema(
  {
    // -----------------------------------------
    // OWNER
    // -----------------------------------------
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // -----------------------------------------
    // PROPERTY DETAILS
    // -----------------------------------------
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    propertyType: {
      type: String,
      enum: ["apartment", "house", "villa", "studio", "pg"],
      required: true,
    },

    // -----------------------------------------
    // PROPERTY ADDRESS
    // -----------------------------------------
    address: {
      line1: String,

      city: {
        type: String,
        required: true,
        index: true,
      },

      state: String,

      pincode: String,
    },

    // -----------------------------------------
    // PROPERTY PRICE & DETAILS
    // -----------------------------------------
    price: {
      type: Number,
      required: true,
      index: true,
    },

    bedrooms: Number,

    bathrooms: Number,

    areaSqft: Number,

    amenities: [
      {
        type: String,
      },
    ],

    images: [
      {
        type: String,
      },
    ],

    // -----------------------------------------
    // AVAILABILITY
    // -----------------------------------------
    availability: {
      isAvailable: {
        type: Boolean,
        default: true,
      },

      availableFrom: {
        type: Date,
        default: Date.now,
      },
    },

    // -----------------------------------------
    // OWNER & LEGAL VERIFICATION
    // -----------------------------------------
    // Owner submits identity and property documents.
    // Admin reviews these details before verifying
    // the property listing.
    ownerVerification: {
      // Owner's legal name
      ownerName: {
        type: String,
        required: true,
      },

      // Type of government ID
      governmentIdType: {
        type: String,
        enum: [
          "Aadhaar",
          "PAN",
          "Driving License",
          "Passport",
          "Other",
        ],
      },

      // Government ID number
      governmentIdNumber: {
        type: String,
      },

      // Uploaded government ID document URL
      governmentIdDocument: {
        type: String,
      },

      // Type of property/legal document
      propertyDocumentType: {
        type: String,
        enum: [
          "Registered Sale Deed",
          "Property Tax Document",
          "Rental Authorization",
          "Other",
        ],
      },

      // Property registration/document number
      propertyDocumentNumber: {
        type: String,
      },

      // Uploaded property ownership document URL
      propertyDocument: {
        type: String,
      },
    },

    // -----------------------------------------
    // ADMIN VERIFICATION
    // -----------------------------------------
    verification: {
      status: {
        type: String,
        enum: ["pending", "verified", "rejected"],
        default: "pending",
      },

      // Admin who reviewed the property
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      // Date/time when admin reviewed it
      reviewedAt: Date,

      // Reason if admin rejects the property
      rejectionReason: String,
    },

    // -----------------------------------------
    // PROPERTY STATISTICS
    // -----------------------------------------
    stats: {
      views: {
        type: Number,
        default: 0,
      },

      bookingRequests: {
        type: Number,
        default: 0,
      },
    },
  },

  // Automatically creates createdAt and updatedAt
  { timestamps: true }
);

// -----------------------------------------
// TEXT SEARCH INDEX
// -----------------------------------------
propertySchema.index({
  title: "text",
  description: "text",
  "address.city": "text",
});

// -----------------------------------------
// EXPORT MODEL
// -----------------------------------------
module.exports = mongoose.model("Property", propertySchema);