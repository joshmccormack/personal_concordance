const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const bibleApiController = require('../controllers/bibleApi');

// Public routes
router.get('/translations', bibleApiController.getAvailableTranslations);
router.get('/passage', bibleApiController.fetchPassage);
router.get('/chapter', bibleApiController.fetchChapter);

// Protected routes - require authentication
router.post('/save-passage', protect, bibleApiController.savePassage);
router.post('/save-chapter', protect, bibleApiController.saveChapter);

module.exports = router;
