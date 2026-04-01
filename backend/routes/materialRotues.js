const express = require('express');
const router = express.Router();
const materialController = require('../controllers/materialController');
const { isLoggedIn } = require('../middleware/auth');
// const upload = require('../middleware/cloudinary');
const multer = require('multer');
// Use MemoryStorage instead of DiskStorage or Cloudinary
const upload = multer({ storage: multer.memoryStorage() });


// 'materialFile' is the name of the field your React frontend must use when sending the file
router.get('/', materialController.getMaterials);
router.get('/filters/metadata', materialController.getFilterMetadata);
router.get('/:id', materialController.getMaterialById);
// router.post('/new', isLoggedIn, upload.single('materialFile'), materialController.uploadMaterial);

router.post('/new',isLoggedIn, upload.single('materialFile'), materialController.uploadMaterial);
router.put('/:id', isLoggedIn, materialController.updateMaterial);
router.delete('/:id', isLoggedIn, materialController.deleteMaterial);   
router.post('/:id/upvote', isLoggedIn, materialController.toggleUpvote);
router.post('/:id/bookmark', isLoggedIn, materialController.toggleBookmark);
router.get("/download/:filename", materialController.downloadFile);
module.exports = router;