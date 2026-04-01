const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
require('dotenv').config();

// 1. Log in to Cloudinary using your .env credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// 2. Configure where the files go
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'studymate_materials', // Creates a clean folder in your Cloudinary dashboard
    resource_type: 'auto', // 'auto' allows PDFs, docs, and images to all be accepted
    allowed_formats: ['jpg', 'png', 'jpeg', 'pdf'] // Restrict what students can upload
  },
});

// 3. Export the Multer middleware
const upload = multer({ storage });

module.exports = upload;