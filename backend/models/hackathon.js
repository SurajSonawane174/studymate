const mongoose = require('mongoose');

const hackathonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  organization: { type: String, required: true }, // e.g., "Google Developer Groups"
  description: { type: String, required: true },
  date: { type: Date, required: true }, // Date of the actual event
  registrationDeadline: { type: Date, required: true }, // Last day to register
  mode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], required: true },
  location: { type: String, default: 'TBA' }, 
  registrationLink: { type: String, required: true },
  bannerUrl: { type: String, required: true }, // Required Supabase public URL
  brochureUrl: { type: String, default: "" },  // Optional Supabase PDF/Image URL
  tags: [{ type: String }],
  upvoteCount: { type: Number, default: 0 },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Hackathon', hackathonSchema);