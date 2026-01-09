const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
const authMiddleware = require('../middleware/auth');

// User routes
router.get('/:id', userController.getUserById);
router.get('/:id/profile', userController.getUserProfile);
router.put('/:id', authMiddleware.protect, userController.updateUser);
router.get('/:id/passages', userController.getUserPassages);
router.get('/:id/topics', userController.getUserTopics);

module.exports = router;