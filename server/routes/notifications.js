const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const notificationsController = require('../controllers/notifications');

// Create a new notification
router.post('/', auth, notificationsController.createNotification);

// Get user notifications
router.get('/user/:userId', auth, notificationsController.getUserNotifications);

// Mark notification as read
router.patch('/:id/read', auth, notificationsController.markAsRead);

// Mark all notifications as read
router.patch('/user/:userId/read-all', auth, notificationsController.markAllAsRead);

// Delete a notification
router.delete('/:id', auth, notificationsController.deleteNotification);

// Get unread notification count
router.get('/user/:userId/count', auth, notificationsController.getNotificationCount);

module.exports = router;