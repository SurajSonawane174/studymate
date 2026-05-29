const mongoose = require('mongoose');

const threadSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, required: true, enum: ['General', 'AI', 'DAA', 'Computer Networks', 'Moodle Assignments'] },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    replies: [{
        content: { type: String, required: true },
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Thread', threadSchema);