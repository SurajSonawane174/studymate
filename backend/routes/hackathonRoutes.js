const express = require('express');
const router = express.Router();
const multer = require('multer');

const { 
  getHackathons, 
  getHackathonById, 
  createHackathon, 
  updateHackathon, 
  deleteHackathon, 
  autoDeletePastHackathons 
} = require('../controllers/hackathonController');

const { isLoggedIn } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage() });
const fileFields = [ 
  { name: 'banner', maxCount: 1 }, 
  { name: 'brochure', maxCount: 1 } 
];

// ==========================================
// HACKATHON ROUTES
// ==========================================

// 1. Get all hackathons
router.get('/', getHackathons);

// 2. Cleanup past hackathons (Must be ABOVE /:id so it doesn't think "cleanup" is an ID)
router.delete('/cleanup/past', isLoggedIn, autoDeletePastHackathons);

// 3. Create a new hackathon
router.post('/new', isLoggedIn, upload.fields(fileFields), createHackathon);

// 4. Get a single hackathon by ID
router.get('/:id', getHackathonById);

// 5. Update a specific hackathon
router.put('/:id', isLoggedIn, upload.fields(fileFields), updateHackathon);

// 6. Delete a specific hackathon
router.delete('/:id', isLoggedIn, deleteHackathon);

module.exports = router;