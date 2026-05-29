const express = require('express');
const router = express.Router();

// Import the newly named controller
const threadController = require('../controllers/threadController');

// Clean, readable MVC routing
router.post('/create', threadController.createThread);
router.get('/category/:category', threadController.getThreadsByCategory);
router.get('/:id', threadController.getThreadById); // simplified URL path to just /:id
router.post('/:id/reply', threadController.replyToThread);

module.exports = router;