const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topics');
const authMiddleware = require('../middleware/auth');

// Topic routes
router.get('/', topicController.getAllTopics);
router.post('/', authMiddleware.protect, topicController.createTopic);
router.get('/:id', topicController.getTopicById);
router.put('/:id', authMiddleware.protect, topicController.updateTopic);
router.delete('/:id', authMiddleware.protect, topicController.deleteTopic);
router.get('/:id/passages', topicController.getTopicPassages);
router.post('/:id/copy', authMiddleware.protect, topicController.copyTopicToUser);

module.exports = router;