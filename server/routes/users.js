const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
const userTopicController = require('../controllers/userTopics');
const authMiddleware = require('../middleware/auth');

// Current user's topics - must come before /:id routes
router.get('/me/topics', authMiddleware.protect, (req, res, next) => {
  // Use req.user directly instead of modifying params
  req.params.id = req.user.id;
  userController.getUserTopics(req, res, next);
});

// User routes
router.get('/:id', userController.getUserById);
router.get('/:id/profile', userController.getUserProfile);
router.put('/:id', authMiddleware.protect, userController.updateUser);
router.get('/:id/passages', userController.getUserPassages);
router.get('/:id/topics', userController.getUserTopics);

module.exports = router;