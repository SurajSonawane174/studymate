const { createNotification } = require('../controllers/notificationController');
const Notification = require('../models/Notification');

const checkMoodleDeadlines = async (user) => {
    // 1. Fetch deadlines from Moodle API (your existing logic)
    const deadlines = await fetchMoodleData(user.moodleToken); 

    for (const assignment of deadlines) {
        // Let's say the assignment is due tomorrow
        const isDueTomorrow = true; // (Simplified for example)

        if (isDueTomorrow) {
            // 2. Check if we ALREADY notified them about this specific assignment
            const alreadyNotified = await Notification.findOne({
                recipient: user._id,
                title: assignment.name
            });

            // 3. If not, CREATE THE NOTIFICATION!
            if (!alreadyNotified) {
                await createNotification(null, {
                    recipientId: user._id,
                    type: 'SYSTEM_ALERT',
                    title: assignment.name,
                    message: `Reminder: ${assignment.name} is due tomorrow on Moodle!`
                });
                console.log("Created deadline notification for user!");
            }
        }
    }
};