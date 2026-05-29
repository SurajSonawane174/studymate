const express = require('express');
const router = express.Router();
const { 
  accessChat, 
  fetchChats, 
  createGroupChat, 
  sendMessage, 
  fetchMessages 
} = require('../controllers/chatController');

// 1. Define the Passport authentication check
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized. Please log in." });
};

// 2. Apply it to the routes
router.route('/')
  .post(ensureAuthenticated, accessChat)
  .get(ensureAuthenticated, fetchChats);

router.route('/group')
  .post(ensureAuthenticated, createGroupChat);

router.route('/:chatId/messages')
  .get(ensureAuthenticated, fetchMessages)
  .post(ensureAuthenticated, sendMessage);

module.exports = router;