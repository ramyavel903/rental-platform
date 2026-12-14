const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const uploadToFirebase = async (fileBuffer, originalName, folder = "misc") => {
  const uploadDir = path.join(__dirname, "..", "uploads", folder);

  // Create folder if it does not exist
  fs.mkdirSync(uploadDir, { recursive: true });

  const safeName = originalName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const filename = `${randomUUID()}-${safeName}`;

  const filePath = path.join(uploadDir, filename);

  // Save image to local backend folder
  fs.writeFileSync(filePath, fileBuffer);

  // URL that the browser can use to display the image
  return `http://localhost:5000/uploads/${folder}/${filename}`;
};

module.exports = { uploadToFirebase };