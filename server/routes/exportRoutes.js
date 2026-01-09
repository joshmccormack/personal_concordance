const express = require('express');
const router = express.Router();
const exportController = require('../controllers/exportController');
const authMiddleware = require('../middleware/auth');

// Export user data
router.get('/users/:userId/export', authMiddleware.authenticate, exportController.exportUserData);

// Export topic data
router.get('/users/:userId/topics/:topicId/export', authMiddleware.authenticate, exportController.exportTopicData);

// Export shared topic data
router.get('/users/:userId/shared-topics/:topicId/export', authMiddleware.authenticate, exportController.exportSharedTopicData);

module.exports = router;