const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { profileStorage, materialStorage, documentStorage } = require('../config/cloudinary');

// Create local uploads folder (fallback)
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Memory storage for Excel files
const memoryStorage = multer.memoryStorage();

// Excel file filter
const excelFilter = (req, file, cb) => {
  if (
    file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.mimetype === 'application/vnd.ms-excel' ||
    file.mimetype === 'text/csv' ||
    file.originalname.match(/\.(xlsx|xls|csv)$/)
  ) {
    cb(null, true);
  } else {
    cb(new Error('Only Excel/CSV files allowed'), false);
  }
};

// Excel upload
const excelUpload = multer({
  storage: memoryStorage,
  fileFilter: excelFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Profile image upload (Cloudinary)
const imageUpload = multer({
  storage: profileStorage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
});

// Document upload (Cloudinary) - for study materials
const documentUpload = multer({
  storage: materialStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

module.exports = { excelUpload, imageUpload, documentUpload };