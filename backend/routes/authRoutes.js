const express = require('express');
const router = express.Router();
const { registerUser, authUser, getUserProfile, updateUserProfile, deleteUser } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/signup', registerUser);
router.post('/login', authUser);
router.get('/me', protect, getUserProfile);
router.put('/me', protect, updateUserProfile);
router.delete('/me', protect, deleteUser);

module.exports = router;
