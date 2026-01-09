const express = require('express');
const router = express.Router();
const searchController = require('../controllers/search');
const authMiddleware = require('../middleware/auth');

// Search routes
router.get('/passages', authMiddleware.protect, searchController.searchPassages);
router.get('/passages/advanced', authMiddleware.protect, searchController.advancedPassageSearch);
router.get('/passages/:passageId/users', authMiddleware.protect, searchController.getUsersWhoSavedPassage);

router.get('/topics', authMiddleware.protect, searchController.searchTopics);
router.get('/topics/:topicId/passages', authMiddleware.protect, searchController.getPassagesByTopic);

router.get('/users', authMiddleware.protect, searchController.searchUsers);

module.exports = router;