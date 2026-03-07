const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getUserTopics,
  getUserTopic,
  createUserTopic,
  updateUserTopic,
  deleteUserTopic,
  getPublicTopics,
  copyUserTopic
} = require('../controllers/userTopics');

// User topic routes
router.use(protect); // All routes require authentication

 // Get all topics for a specific user
router.get('/users/:userId/topics', authorize('user', 'admin'), getUserTopics);

// Get current user's topics
router.get('/users/me/topics', (req, res, next) => {
  req.params.userId = req.user.id;
  getUserTopics(req, res, next);
});

// Get a specific user topic relationship
router.get('/users/:userId/topics/:topicId', authorize('user', 'admin'), getUserTopic);

// Create a new user topic relationship
router.post('/users/:userId/topics', authorize('user', 'admin'), createUserTopic);

// Update user topic relationship
router.put('/users/:userId/topics/:topicId', authorize('user', 'admin'), updateUserTopic);

// Delete user topic relationship
router.delete('/users/:userId/topics/:topicId', authorize('user', 'admin'), deleteUserTopic);

// Get public topics from other users
router.get('/public', getPublicTopics);

// Copy a topic from another user to current user
router.post('/:topicId/copy', copyUserTopic);

module.exports = router;