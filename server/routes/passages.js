const express = require('express');
const router = express.Router();
const passageController = require('../controllers/passages');
const authMiddleware = require('../middleware/auth');

// Passage routes
router.post('/', authMiddleware.protect, passageController.createPassage);
router.get('/:id', authMiddleware.optionalAuth, passageController.getPassageById);
router.put('/:id', authMiddleware.protect, passageController.updatePassage);
router.delete('/:id', authMiddleware.protect, passageController.deletePassage);
router.get('/:id/topics', passageController.getPassageTopics);
router.get('/:id/users', passageController.getUsersWhoSavedPassage);

// Assign topics to a user's passage
router.post('/:id/topics', authMiddleware.protect, passageController.assignTopicsToPassage);

module.exports = router;