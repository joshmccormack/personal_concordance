const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const exportService = {

  async exportUserData(userId) {
    try {
      // Get all user passages with associated topics and passage details
      const userPassages = await prisma.userPassage.findMany({
        where: { userId },
        include: {
          passage: true,
          topics: {
            include: { topic: true }
          }
        }
      });

      // Get all user topics
      const userTopics = await prisma.userTopic.findMany({
        where: { userId },
        include: { topic: true }
      });

      // Format the data for export
      const exportData = {
        userId,
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passage?.id,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          topicId: up.topics.length > 0 ? up.topics[0].topicId : null,
          topicName: up.topics.length > 0 ? up.topics[0].topic?.name : null,
          notes: up.notes,
          highlightColor: null, // Would need to fetch from UserPassageHighlight
          isFavorite: up.isFavorite,
          createdAt: up.savedAt,
          updatedAt: up.savedAt
        })),
        topics: userTopics.map(ut => ({
          topicId: ut.topic?.id,
          name: ut.topic?.name,
          description: ut.topic?.description,
          isShared: ut.isShared,
          isPublic: ut.isPublic,
          createdAt: ut.createdAt,
          updatedAt: ut.updatedAt
        }))
      };

      return exportData;
    } catch (error) {
      console.error('Error exporting user data:', error);
      throw error;
    }
  },

  async exportTopicData(userId, topicId) {
    try {
      // Get topic details
      const userTopic = await prisma.userTopic.findUnique({
        where: {
          userId_topicId: {
            userId,
            topicId
          }
        },
        include: { topic: true }
      });

      if (!userTopic) {
        throw new Error('Topic not found');
      }

      // Get all passages for this topic
      const userPassages = await prisma.userPassage.findMany({
        where: {
          userId,
          topics: {
            some: { topicId }
          }
        },
        include: { passage: true }
      });

      // Format the data for export
      const exportData = {
        userId,
        topicId,
        topicName: userTopic.topic?.name,
        topicDescription: userTopic.topic?.description,
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passage?.id,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          notes: up.notes,
          highlightColor: null,
          isFavorite: up.isFavorite,
          createdAt: up.savedAt,
          updatedAt: up.savedAt
        })),
        topicInfo: {
          isShared: userTopic.isShared,
          isPublic: userTopic.isPublic,
          createdAt: userTopic.createdAt,
          updatedAt: userTopic.updatedAt
        }
      };

      return exportData;
    } catch (error) {
      console.error('Error exporting topic data:', error);
      throw error;
    }
  },

  async exportSharedTopicData(userId, topicId) {
    try {
      // Get the shared topic
      const sharedTopic = await prisma.userTopic.findFirst({
        where: {
          topicId,
          userId: { not: userId },
          isShared: true
        },
        include: {
          topic: true,
          user: {
            select: { id: true, username: true, email: true }
          }
        }
      });

      if (!sharedTopic) {
        throw new Error('Shared topic not found');
      }

      // Get all passages for this shared topic
      const userPassages = await prisma.userPassage.findMany({
        where: {
          topics: {
            some: { topicId }
          }
        },
        include: {
          passage: true,
          user: {
            select: { id: true, username: true }
          }
        }
      });

      // Format the data for export
      const exportData = {
        userId,
        topicId,
        topicName: sharedTopic.topic?.name,
        topicDescription: sharedTopic.topic?.description,
        sharedBy: {
          userId: sharedTopic.user.id,
          username: sharedTopic.user.username,
          email: sharedTopic.user.email
        },
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passage?.id,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          notes: up.notes,
          highlightColor: null,
          isFavorite: up.isFavorite,
          createdAt: up.savedAt,
          updatedAt: up.savedAt,
          savedBy: {
            userId: up.user.id,
            username: up.user.username
          }
        })),
        topicInfo: {
          isShared: sharedTopic.isShared,
          isPublic: sharedTopic.isPublic,
          createdAt: sharedTopic.createdAt,
          updatedAt: sharedTopic.updatedAt
        }
      };

      return exportData;
    } catch (error) {
      console.error('Error exporting shared topic data:', error);
      throw error;
    }
  }
};

module.exports = exportService;