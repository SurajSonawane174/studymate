const express = require('express');
const router = express.Router();
const multer = require('multer');
const { isLoggedIn } = require('../middleware/auth');

const { 
  getScholarships, createScholarship, updateScholarship, deleteScholarship 
} = require('../controllers/scholarshipController');

const upload = multer({ storage: multer.memoryStorage() });

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') next();
  else res.status(403).json({ message: "Forbidden: Admin only." });
};

router.get('/', getScholarships);
router.post('/new', isLoggedIn, isAdmin, upload.single('document'), createScholarship);
router.put('/:id', isLoggedIn, isAdmin, upload.single('document'), updateScholarship);
router.delete('/:id', isLoggedIn, isAdmin, deleteScholarship);

module.exports = router;