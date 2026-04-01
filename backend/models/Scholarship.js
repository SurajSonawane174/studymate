const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  provider: { 
    type: String, 
    required: true // e.g., "MahaDBT", "AICTE", "Private Foundation"
  },
  description: { 
    type: String, 
    required: true 
  },
  amount: { 
    type: String, // e.g., "₹50,000/year" or "100% Tuition Fee"
    default: "Variable"
  },
  
  // --- ELIGIBILITY FILTERS (Arrays allow multiple selections) ---
  
  targetYears: [{
    type: String,
    enum: ['First', 'Second', 'Third', 'Fourth', 'All'],
    default: ['All']
  }],
  targetCourses: [{
    type: String,
    enum: ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'All'],
    default: ['All']
  }],
  targetCategories: [{
    type: String,
    enum: ['Open', 'OBC', 'SC', 'ST', 'VJNT', 'SBC', 'EWS', 'All'],
    default: ['All']
  }],
  targetGender: {
    type: String,
    enum: ['Male', 'Female', 'All'],
    default: 'All'
  },

  // --- LOGISTICS & MEDIA ---

  deadline: { 
    type: Date, 
    required: true 
  },
  applicationUrl: { 
    type: String, // Link to the official application portal (e.g., MahaDBT website)
    required: false 
  },
  documentUrl: { 
    type: String // The Supabase URL for the uploaded PDF/Notice
  },
  
  // --- ADMIN TRACKING ---
  postedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Scholarship', scholarshipSchema);