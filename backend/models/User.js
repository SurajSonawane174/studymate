const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose').default;

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mis: { type: String, required: true, unique: true },
  phone: { type: Number, require: true, unique: true },
  course: {
    type: String,
    required: true,
    enum: ['B.Tech', 'M.Tech', 'B.Plan', 'M.Plan', 'Ph.D', 'Other'],
    default: 'B.Tech'
  },
  branch: {
    type: String,
    required: true,
    enum: ['CSE', 'IT', 'EXTC', 'EEE', 'MECH', 'CIVIL', 'MANU', 'INSTRU', 'META', 'AIML', 'OTHER']
  },
  currentSemester: { type: Number, min: 1, max: 8 },
  email: { type: String, required: true, unique: true, lowercase: true },
  profilePic: { type: String, default: 'default_avatar_url.png' },
  role: { type: String, enum: ['student', 'moderator', 'admin'], default: 'student' },
  reputation: { type: Number, default: 0 },
  interests: [{ type: String }],
  socialLinks: {
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    instagram: { type: String, default: '' }
  },
  moodleToken: { 
    type: String, 
    default: null 
  },
  bookmarkedMaterials: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});
userSchema.plugin(passportLocalMongoose, { usernameField: 'mis' });

module.exports = mongoose.model('User', userSchema);