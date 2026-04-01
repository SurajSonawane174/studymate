const express = require('express');
const router = express.Router();
const multer = require('multer');
const { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { isLoggedIn , isAdmin} = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage() });


router.get('/', getAnnouncements);

// Restricted Routes
router.post('/new', isLoggedIn, isAdmin, upload.single('attachment'), createAnnouncement);
router.put('/:id', isLoggedIn, isAdmin, upload.single('attachment'), updateAnnouncement);
router.delete('/:id', isLoggedIn, isAdmin, deleteAnnouncement);

module.exports = router;