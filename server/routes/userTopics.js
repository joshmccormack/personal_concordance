const express = require('express');
const router = express.Router();
const userTopicsController = require('../controllers/userTopics');
const authMiddleware = require('../middleware/auth');

// Get all topics for a specific user
router.get('/users/:userId/topics', authMiddleware.authenticate, userTopicsController.getUserTopics);

// Get a specific topic for a user
router.get('/users/:userId/topics/:topicId', authMiddleware.authenticate, userTopicsController.getUserTopic);

// Create or update a user topic
router.post('/users/:userId/topics', authMiddleware.authenticate, userTopicsController.upsertUserTopic);
router.put('/users/:userId/topics/:topicId', authMiddleware.authenticate, userTopicsController.upsertUserTopic);

// Update sharing status for a user topic
router.patch('/users/:userId/topics/:topicId/sharing', authMiddleware.authenticate, userTopicsController.updateUserTopicSharing);

// Delete a user topic
router.delete('/users/:userId/topics/:topicId', authMiddleware.authenticate, userTopicsController.deleteUserTopic);

// Get shared topics from other users
router.get('/users/:userId/shared-topics', authMiddleware.authenticate, userTopicsController.getSharedTopicsFromOthers);

// Copy a topic from another user
router.post('/users/:userId/topics/:topicId/copy', authMiddleware.authenticate, userTopicsController.copyTopicFromUser);

module.exports = router;