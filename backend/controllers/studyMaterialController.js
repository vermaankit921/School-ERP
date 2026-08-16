const StudyMaterial = require('../models/StudyMaterial');
const Student = require('../models/Student');
const { deleteFile, getPublicIdFromUrl, getResourceTypeFromUrl } = require('../config/cloudinary');

// @desc    Upload study material
const uploadMaterial = async (req, res) => {
  try {
    console.log('Upload request received');
    console.log('File:', req.file);
    
    const materialData = { ...req.body, uploadedBy: req.user.id };

    if (req.file) {
      materialData.fileName = req.file.originalname;
      
      // Use the Cloudinary URL as-is (don't modify)
      materialData.fileUrl = req.file.path;
      materialData.fileSize = req.file.size;
      materialData.fileMimeType = req.file.mimetype;
      
      if (req.file.filename) {
        materialData.cloudinaryId = req.file.filename;
      } else if (req.file.public_id) {
        materialData.cloudinaryId = req.file.public_id;
      }
      
      // Determine resource type from extension
      const ext = req.file.originalname.split('.').pop().toLowerCase();
      if (['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt'].includes(ext)) {
        materialData.cloudinaryResourceType = 'raw';
      } else if (['mp4', 'mov', 'avi'].includes(ext)) {
        materialData.cloudinaryResourceType = 'video';
      } else {
        materialData.cloudinaryResourceType = 'image';
      }
      
      console.log('Saved fileUrl:', materialData.fileUrl);
    }

    if (typeof materialData.tags === 'string') {
      materialData.tags = materialData.tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const material = await StudyMaterial.create(materialData);
    const populated = await StudyMaterial.findById(material._id)
      .populate('uploadedBy', 'name role')
      .populate('class');

    return res.status(201).json({
      success: true,
      message: 'Study material uploaded successfully!',
      data: populated,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message,
    });
  }
};

// @desc    Get all materials (filtered)
const getAllMaterials = async (req, res) => {
  try {
    const { classId, subject, type, chapter } = req.query;
    let query = {};
    
    if (classId) query.class = classId;
    if (subject) query.subject = subject;
    if (type) query.type = type;
    if (chapter) query.chapter = chapter;

    const materials = await StudyMaterial.find(query)
      .populate('uploadedBy', 'name role')
      .populate('class')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: materials.length,
      data: materials,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my materials (student - based on their class)
const getMyMaterials = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const { subject, type } = req.query;
    let query = { class: student.class, isPublic: true };
    if (subject) query.subject = subject;
    if (type) query.type = type;

    const materials = await StudyMaterial.find(query)
      .populate('uploadedBy', 'name role')
      .sort({ createdAt: -1 });

    // Group by subject
    const grouped = {};
    materials.forEach(m => {
      if (!grouped[m.subject]) grouped[m.subject] = [];
      grouped[m.subject].push(m);
    });

    return res.status(200).json({
      success: true,
      count: materials.length,
      grouped,
      data: materials,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Track download
const downloadMaterial = async (req, res) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    material.downloads += 1;
    await material.save();

    return res.status(200).json({
      success: true,
      data: material,
      downloadUrl: material.fileUrl,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update material
const updateMaterial = async (req, res) => {
  try {
    const material = await StudyMaterial.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    return res.status(200).json({ success: true, data: material });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete material
const deleteMaterial = async (req, res) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }

    // Delete from Cloudinary
    if (material.fileUrl && material.fileUrl.includes('cloudinary')) {
      try {
        const publicId = material.cloudinaryId || getPublicIdFromUrl(material.fileUrl);
        const resourceType = material.cloudinaryResourceType || getResourceTypeFromUrl(material.fileUrl);
        
        if (publicId) {
          console.log('Deleting from Cloudinary:', publicId, 'Type:', resourceType);
          await deleteFile(publicId, resourceType);
        }
      } catch (e) {
        console.log('Cloudinary delete error:', e.message);
      }
    }

    await StudyMaterial.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadMaterial,
  getAllMaterials,
  getMyMaterials,
  downloadMaterial,
  updateMaterial,
  deleteMaterial,
};