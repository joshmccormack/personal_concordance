const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getUserTaxonomy, getUserPassagesByTopic, copyUserTopic, copyUserPassage } = require('../controllers/taxonomy');

// Get a user's complete taxonomy (topics and passages)
router.get('/:userId/taxonomy', auth, getUserTaxonomy);

// Get all passages for a specific topic in a user's taxonomy
router.get('/:userId/topics/:topicId/passages', auth, getUserPassagesByTopic);

// Copy a topic from another user to current user's taxonomy
router.post('/:userId/topics/:topicId/copy', auth, copyUserTopic);

// Copy a passage from another user to current user's passages
router.post('/:userId/passages/:passageId/copy', auth, copyUserPassage);

module.exports = router;