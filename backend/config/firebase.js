const admin = require("firebase-admin");

// Initialize Firebase Admin using service account credentials from env vars.
// Firebase Auth verifies tenant/owner/admin login tokens.
// Firebase Cloud Storage stores lease documents and property images securely.
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
  }),
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
});

const bucket = admin.storage().bucket();

module.exports = { admin, bucket };
