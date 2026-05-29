const Notification = require('../models/Notification');

// --- 1. GET ALL NOTIFICATIONS FOR A USER ---
const getUserNotifications = async (req, res) => {
    try {
        // Grab the ObjectId directly from the logged-in session! No extra DB query.
        const userId = req.user._id; 

        const notifications = await Notification.find({ recipient: userId })
            .populate('sender', 'name profilePic') 
            .sort({ createdAt: -1 })
            .limit(50);

        const unreadCount = await Notification.countDocuments({ 
            recipient: userId, 
            isRead: false 
        });

        res.status(200).json({
            notifications,
            unreadCount
        });
    } catch (error) {
        console.error("Fetch Notifications Error:", error);
        res.status(500).json({ message: "Failed to fetch notifications." });
    }
};

// --- 2. MARK A SINGLE NOTIFICATION AS READ ---
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params; // The Notification's ObjectId from the URL
        const userId = req.user._id; // The User's ObjectId from the session
        
        // Match the notification ID and the session user's ObjectId directly
        const notification = await Notification.findOneAndUpdate(
            { _id: id, recipient: userId }, 
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ message: "Notification not found." });
        }

        res.status(200).json(notification);
    } catch (error) {
        console.error("Mark Read Error:", error);
        res.status(500).json({ message: "Failed to update notification." });
    }
};

// --- 3. MARK ALL AS READ ---
const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user._id; // The User's ObjectId from the session

        // Update all unread notifications for this session user directly
        await Notification.updateMany(
            { recipient: userId, isRead: false },
            { isRead: true }
        );

        res.status(200).json({ message: "All notifications marked as read." });
    } catch (error) {
        console.error("Mark All Read Error:", error);
        res.status(500).json({ message: "Failed to clear notifications." });
    }
};
const createNotification = async (io, { recipientId, senderId, message, type, title }) => {
    try {
        // 1. Save to MongoDB
        const newNotif = new Notification({
            recipient: recipientId, // Must be the MongoDB _id
            sender: senderId,
            message,
            type,
            title,
            isRead: false
        });
        await newNotif.save();

        // 2. Populate sender info so the frontend can show the name/pic immediately
        const populatedNotif = await newNotif.populate('sender', 'name profilePic');

        // 3. Send via Socket.io to the specific user
        // We use the recipientId as the room name (assuming you joined that room on connection)
        if (io) {
            io.to(recipientId.toString()).emit('new_notification', populatedNotif);
        }

        return populatedNotif;
    } catch (error) {
        console.error("Error creating notification:", error);
    }
};

module.exports = {
    getUserNotifications,
    markAsRead,
    markAllAsRead,
    createNotification,
};