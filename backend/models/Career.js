const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true },
  title: { type: String, required: true }, 
  company: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['Internship', 'Placement'], 
    required: true 
  },
  course: { 
    type: String, 
    enum: ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'Other'], 
    required: true 
  },
  branch: { 
    type: String, 
    enum: ['CSE', 'IT', 'AI/DS', 'ECE', 'EE', 'ME', 'CE', 'Other'], 
    required: true 
  },
  batch: { type: String, required: true }, // e.g., "2025"
  description: { type: String, required: true },
  companyLogoUrl: { type: String, default: "" }, 
  experiencePdfUrl: { type: String, default: "" }, 
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Career', careerSchema);