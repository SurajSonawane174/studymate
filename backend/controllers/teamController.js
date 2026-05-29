// Inside controllers/teamController.js
const socketUtil = require('../utils/socket');

const requestToJoinTeam = async (req, res) => {
    // ... logic to save the request to MongoDB ...

    const teamOwnerId = req.body.ownerId; // The student getting the notification

    // 1. Look up the team owner in our Socket Address Book
    const targetSocket = socketUtil.getSocketId(teamOwnerId);

    // 2. If they are currently online, send it to them instantly!
    if (targetSocket) {
        socketUtil.getIO().to(targetSocket).emit('new_notification', {
            type: 'TEAM_REQUEST',
            title: 'New Teammate Request!',
            message: 'Suraj wants to join your Hackathon team.',
            time: new Date()
        });
    }

    res.status(200).json({ message: "Request sent successfully" });
};