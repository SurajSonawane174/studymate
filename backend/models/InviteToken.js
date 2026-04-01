const mongoose = require('mongoose');

const inviteTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  mis: { type: String, required: true }, // Just for your reference
  isUsed: { type: Boolean, default: false },
  expiresAt: { type: Date, required: true } // Let's make it expire in 7 days
}, { timestamps: true });

module.exports = mongoose.model('InviteToken', inviteTokenSchema);