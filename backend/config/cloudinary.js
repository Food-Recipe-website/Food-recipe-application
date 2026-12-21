// Import the Cloudinary library and access its version 2 API.
const { v2: cloudinary } = require("cloudinary");

// Configure Cloudinary using credentials stored in environment variables.
// This keeps sensitive API credentials outside the source code.
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Export the configured Cloudinary instance so other files can use it.
module.exports = cloudinary;
