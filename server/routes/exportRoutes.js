const express = require('express');
const router = express.Router();
const exportController = require('../controllers/exportController');
const authMiddleware = require('../middleware/auth');

// Export user data
router.get('/users/:userId/export', authMiddleware.protect, exportController.exportUserData);

// Export topic data
router.get('/users/:userId/topics/:topicId/export', authMiddleware.protect, exportController.exportTopicData);

// Export shared topic data
router.get('/users/:userId/shared-topics/:topicId/export', authMiddleware.protect, exportController.exportSharedTopicData);

module.exports = router;