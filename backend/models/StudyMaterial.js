const mongoose = require('mongoose');

const studyMaterialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    
    subject: { type: String, required: true },
    chapter: String,
    topic: String,
    
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    
    type: {
      type: String,
      enum: ['notes', 'pdf', 'video', 'presentation', 'worksheet', 'syllabus', 'other'],
      default: 'pdf',
    },
    
    // File details
    fileName: String,
    fileUrl: String,
    fileSize: Number,
    fileMimeType: String,
    cloudinaryId: String,
    cloudinaryResourceType: { 
      type: String, 
      enum: ['image', 'video', 'raw', 'auto'], 
      default: 'auto' 
    },
    
    // For external links
    videoUrl: String,
    externalUrl: String,
    
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    downloads: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    
    isPublic: { type: Boolean, default: true },
    tags: [String],
  },
  { timestamps: true }
);

studyMaterialSchema.index({ class: 1, subject: 1, chapter: 1 });

module.exports = mongoose.model('StudyMaterial', studyMaterialSchema);