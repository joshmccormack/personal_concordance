const exportService = require('../services/exportService');
const errorHandler = require('../utils/errorHandler');

const exportController = {
  
  async exportUserData(req, res) {
    try {
      const { userId } = req.params;
      
      // Check if the requesting user matches the userId or is an admin
      if (req.user.id !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized to export this user\'s data' });
      }
      
      const exportData = await exportService.exportUserData(userId);
      
      res.json({
        success: true,
        data: exportData,
        message: 'User data exported successfully'
      });
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to export user data');
    }
  },
  
  async exportTopicData(req, res) {
    try {
      const { userId, topicId } = req.params;
      
      // Check if the requesting user matches the userId or is an admin
      if (req.user.id !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized to export this topic' });
      }
      
      const exportData = await exportService.exportTopicData(userId, topicId);
      
      res.json({
        success: true,
        data: exportData,
        message: 'Topic data exported successfully'
      });
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to export topic data');
    }
  },
  
  async exportSharedTopicData(req, res) {
    try {
      const { userId, topicId } = req.params;
      
      // For shared topics, the user just needs to be authenticated
      // The service will handle checking if the topic is actually shared
      const exportData = await exportService.exportSharedTopicData(userId, topicId);
      
      res.json({
        success: true,
        data: exportData,
        message: 'Shared topic data exported successfully'
      });
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to export shared topic data');
    }
  }
};

module.exports = exportController;