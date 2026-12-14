const multer = require("multer");

// Files are held in memory briefly, then streamed to Firebase Cloud Storage
// (see utils/storage.js) — nothing is written to local disk.
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

module.exports = upload;
