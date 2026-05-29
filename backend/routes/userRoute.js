const express = require('express');
const router = express.Router();
const passport = require('passport');
const userController = require('../controllers/userController');

router.post('/register', userController.registerUser);
router.post('/login', passport.authenticate('local'), userController.loginUser);
router.post('/logout', userController.logoutUser);

router.post('/:mis/change-password', userController.changePassword);
router.post('/:mis/bookmark', userController.bookmarkMaterial); 

// --- PUT THE /me ROUTE HERE, BEFORE /:mis ---
router.get('/me', userController.getCurrentUser);

router.get('/', userController.getAllUsers);
router.get('/:mis', userController.getUserByMis);
router.put('/:mis', userController.updateUser);
router.delete('/:mis', userController.deleteUser);

module.exports = router;