const express = require('express');
const router = express.Router();
const { executeCommand } = require('../controllers/commandController');
const { protect } = require('../middleware/authMiddleware');

// Protect the command route so we know which user is sending the command
router.post('/', protect, executeCommand);

module.exports = router;
