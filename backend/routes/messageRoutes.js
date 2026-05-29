const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');

// MUST import your Multer middleware (configured for memoryStorage!)
const upload = require('../middlewares/upload'); 

const isLoggedIn = (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ error: "You must be logged in to access messages." });
};

router.get('/history/:friendId', isLoggedIn, messageController.getChatHistory);
router.get('/inbox', isLoggedIn, messageController.getInbox);

// Notice upload.single('attachment'). The word 'attachment' is the key 
// your frontend must use when appending the file to FormData.
router.post('/send', isLoggedIn, upload.single('attachment'), messageController.sendMessage);

module.exports = router;