const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    // Who is receiving this notification?
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Who triggered it? (Can be null if it's an automated system alert)
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null 
    },

    // Categorize the alert so the frontend can show different icons (e.g., 👥, 📢, ⚠️)
    type: {
        type: String,
        enum: ['TEAM_REQUEST', 'FORUM_REPLY', 'FORUM_UPVOTE', 'SYSTEM_ALERT', 'MESS_UPDATE'],
        required: true
    },

    title: {
        type: String,
        required: true
    },

    message: {
        type: String,
        required: true
    },

    // Where should the user go when they click the notification? (e.g., "/forum/post/123")
    actionLink: {
        type: String,
        default: null
    },

    // The most important field!
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);