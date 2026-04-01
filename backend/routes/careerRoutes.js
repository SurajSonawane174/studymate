const express = require('express');
const router = express.Router();
const multer = require('multer');

const { 
  getCareers, 
  createCareer, 
  updateCareer, 
  deleteCareer,
  generateInviteLink,        // <-- NEW
  submitCareerViaToken       // <-- NEW
} = require('../controllers/careerController');

const { isLoggedIn } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage() });

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: "Forbidden: Only admins can perform this action." });
  }
};

// --- ROUTES ---

// 1. Get all stories (Public/Logged in users)
router.get('/', getCareers);

// 2. Admin Manually Creates Story
router.post('/new', isLoggedIn, isAdmin, upload.fields([
  { name: 'companyLogo', maxCount: 1 }, { name: 'experiencePdf', maxCount: 1 }
]), createCareer);

// 3. Admin Updates Story
router.put('/:id', isLoggedIn, isAdmin, upload.fields([
  { name: 'companyLogo', maxCount: 1 }, { name: 'experiencePdf', maxCount: 1 }
]), updateCareer);

// 4. Admin Deletes Story
router.delete('/:id', isLoggedIn, isAdmin, deleteCareer);

// ==========================================
// NEW INVITE SYSTEM ROUTES
// ==========================================

// 5. Admin Generates an Invite Link
router.post('/invite', isLoggedIn, isAdmin, generateInviteLink);

// 6. Student Submits via Token (Notice: No isAdmin or isLoggedIn required here!)
router.post('/submit/:token',isLoggedIn, upload.fields([
  { name: 'companyLogo', maxCount: 1 }, { name: 'experiencePdf', maxCount: 1 }
]), submitCareerViaToken);

module.exports = router;