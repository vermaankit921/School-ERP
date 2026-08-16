const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for Profile Photos (Images)
const profileStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'school-erp/profiles',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [
      { width: 400, height: 400, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  },
});

// Storage for Student Documents
const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'school-erp/documents',
    resource_type: 'auto',
    allowed_formats: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'jpg', 'png'],
  },
});

// Storage for Study Materials - FIXED FOR PDF DOWNLOADS
// Storage for Study Materials - KEEPS extension in URL
const materialStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let resourceType = 'auto';
    const ext = file.originalname.split('.').pop().toLowerCase();
    
    if (['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt'].includes(ext)) {
      resourceType = 'raw';
    } else if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) {
      resourceType = 'video';
    } else if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext)) {
      resourceType = 'image';
    }

    // Keep extension in public_id for raw files (PDFs need this!)
    const fileNameWithoutExt = file.originalname.replace(/\.[^/.]+$/, '').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
    const timestamp = Date.now();
    
    return {
      folder: 'school-erp/materials',
      resource_type: resourceType,
      public_id: resourceType === 'raw' 
        ? `${timestamp}_${fileNameWithoutExt}.${ext}`  // Include extension for raw
        : `${timestamp}_${fileNameWithoutExt}`,         // No extension for image/video
      use_filename: false,
      unique_filename: false,
    };
  },
});

// Delete file from cloudinary
const deleteFile = async (publicId, resourceType = 'image') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw error;
  }
};

// Extract public ID from URL
const getPublicIdFromUrl = (url) => {
  if (!url) return null;
  try {
    // Handle URLs like: https://res.cloudinary.com/xxx/raw/upload/v1234/folder/filename.pdf
    const matches = url.match(/\/(?:image|video|raw)\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/);
    return matches ? matches[1] : null;
  } catch (e) {
    return null;
  }
};

// Get resource type from URL
const getResourceTypeFromUrl = (url) => {
  if (!url) return 'image';
  if (url.includes('/raw/')) return 'raw';
  if (url.includes('/video/')) return 'video';
  return 'image';
};

module.exports = {
  cloudinary,
  profileStorage,
  documentStorage,
  materialStorage,
  deleteFile,
  getPublicIdFromUrl,
  getResourceTypeFromUrl,
};