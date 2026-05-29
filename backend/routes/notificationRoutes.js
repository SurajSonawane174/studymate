const express = require('express');
const router = express.Router();
const { 
    getUserNotifications, 
    markAsRead, 
    markAllAsRead ,
    createNotification
} = require('../controllers/notificationController');

// Import your existing auth middleware
const { isLoggedIn } = require('../middleware/auth'); 

// Fetch notifications and unread count
router.get('/', isLoggedIn, getUserNotifications);

// Mark a specific notification as read (e.g., PUT /api/notifications/65abc123/read)
router.put('/:id/read', isLoggedIn, markAsRead);

// Mark all as read (e.g., PUT /api/notifications/read-all)
router.put('/read-all', isLoggedIn, markAllAsRead);
// Add this TEST route at the bottom:
router.post('/test-create', isLoggedIn, async (req, res) => {
    try {
        // We are triggering your create function manually here
        await createNotification(null, { // Passing null for 'io' if you aren't using sockets yet
            recipientId: req.user._id, 
            type: 'SYSTEM_ALERT',
            title: '🚨 Test Alert',
            message: 'Your notification system is officially working!'
        });

        res.status(200).json({ message: "Test notification injected into the database!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
module.exports = router;