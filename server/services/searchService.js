const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class SearchService {
  
  // Search passages by text content
  static async searchPassages(query, userId, options = {}) {
    const { page = 1, limit = 20, includePrivate = false } = options;
    
    // Build the base query
    const where = {
      OR: [
        { text: { contains: query, mode: 'insensitive' } },
        { reference: { contains: query, mode: 'insensitive' } }
      ]
    };
    
    // If not including private passages, only show public ones
    if (!includePrivate) {
      where.isPublic = true;
    }
    
    // Find passages matching the query
    const passages = await prisma.passage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: {
          select: { id: true, username: true, name: true }
        }
      }
    });
    
    // Get total count for pagination
    const total = await prisma.passage.count({ where });
    
    // For each passage, check if the current user has saved it
    const passagesWithUserData = await Promise.all(passages.map(async (passage) => {
      const userPassage = userId 
        ? await prisma.userPassage.findUnique({
            where: {
              userId_passageId: {
                userId,
                passageId: passage.id
              }
            },
            include: {
              topics: {
                include: { topic: true }
              }
            }
          })
        : null;
      
      return {
        ...passage,
        savedByUser: !!userPassage,
        userTopics: userPassage ? userPassage.topics.map(t => t.topic) : [],
        userNotes: userPassage ? userPassage.notes : null
      };
    }));
    
    return {
      results: passagesWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Advanced search with filters
  static async advancedPassageSearch(query, filters = {}, userId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const { 
      book, 
      version, 
      language, 
      minChapter, 
      maxChapter, 
      includePrivate = false,
      user: filterUserId
    } = filters;
    
    // Build the query
    const where = {};
    
    if (query) {
      where.OR = [
        { text: { contains: query, mode: 'insensitive' } },
        { reference: { contains: query, mode: 'insensitive' } }
      ];
    }
    
    // Apply filters
    if (book) {
      where.book = { contains: book, mode: 'insensitive' };
    }
    
    if (version) {
      where.version = version;
    }
    
    if (language) {
      where.language = language;
    }
    
    if (minChapter || maxChapter) {
      where.chapter = {};
      if (minChapter) where.chapter.gte = parseInt(minChapter);
      if (maxChapter) where.chapter.lte = parseInt(maxChapter);
    }
    
    if (filterUserId) {
      where.createdBy = filterUserId;
    }
    
    if (!includePrivate) {
      where.isPublic = true;
    }
    
    // Find passages
    const passages = await prisma.passage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: {
          select: { id: true, username: true, name: true }
        }
      }
    });
    
    const total = await prisma.passage.count({ where });
    
    // Enhance with user data
    const passagesWithUserData = await Promise.all(passages.map(async (passage) => {
      const userPassage = userId 
        ? await prisma.userPassage.findUnique({
            where: {
              userId_passageId: {
                userId,
                passageId: passage.id
              }
            },
            include: {
              topics: {
                include: { topic: true }
              }
            }
          })
        : null;
      
      return {
        ...passage,
        savedByUser: !!userPassage,
        userTopics: userPassage ? userPassage.topics.map(t => t.topic) : [],
        userNotes: userPassage ? userPassage.notes : null
      };
    }));
    
    return {
      results: passagesWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Search topics
  static async searchTopics(query, userId, options = {}) {
    const { page = 1, limit = 20, includePrivate = false } = options;
    
    const where = {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } }
      ]
    };
    
    if (!includePrivate) {
      where.isPublic = true;
    }
    
    const topics = await prisma.topic.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: {
          select: { id: true, username: true, name: true }
        },
        passages: {
          include: {
            passage: true
          }
        }
      }
    });
    
    const total = await prisma.topic.count({ where });
    
    // Enhance with user data
    const topicsWithUserData = await Promise.all(topics.map(async (topic) => {
      const userTopic = userId 
        ? await prisma.topicShare.findFirst({
            where: {
              topicId: topic.id,
              userId
            }
          })
        : null;
      
      return {
        ...topic,
        passages: topic.passages.map(p => p.passage),
        sharedWithUser: !!userTopic,
        permission: userTopic ? userTopic.permission : null
      };
    }));
    
    return {
      results: topicsWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Search users
  static async searchUsers(query, options = {}) {
    const { page = 1, limit = 20 } = options;
    
    const where = {
      OR: [
        { username: { contains: query, mode: 'insensitive' } },
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } }
      ]
    };
    
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        bio: true,
        profilePicture: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });
    
    const total = await prisma.user.count({ where });
    
    return {
      results: users,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Get passages by topic
  static async getPassagesByTopic(topicId, userId, options = {}) {
    const { page = 1, limit = 20 } = options;
    
    // Find the topic
    const topic = await prisma.topic.findUnique({
      where: { id: topicId }
    });
    
    if (!topic) {
      throw new Error('Topic not found');
    }
    
    // Check privacy
    if (!topic.isPublic) {
      // If topic is private, check if user has access
      const hasAccess = userId && (
        topic.createdBy === userId ||
        (await prisma.topicShare.findFirst({
          where: { topicId, userId }
        }))
      );
      
      if (!hasAccess) {
        throw new Error('Private topic - access denied');
      }
    }
    
    // Get passages through UserPassage
    const userPassages = await prisma.userPassage.findMany({
      where: {
        topics: {
          some: { topicId }
        }
      },
      include: {
        passage: true,
        topics: {
          include: { topic: true }
        }
      },
      orderBy: { savedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });
    
    // Get full count
    const total = await prisma.userPassage.count({
      where: {
        topics: {
          some: { topicId }
        }
      }
    });
    
    // Enhance passages with user data
    const passagesWithUserData = userPassages.map(up => ({
      ...up.passage,
      savedByUser: userId === up.userId,
      userTopics: up.topics.map(t => t.topic),
      userNotes: up.notes
    }));
    
    return {
      topic: {
        id: topic.id,
        name: topic.name,
        description: topic.description,
        createdBy: topic.createdBy,
        isPublic: topic.isPublic
      },
      passages: passagesWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Get users who saved a specific passage
  static async getUsersWhoSavedPassage(passageId, options = {}) {
    const { page = 1, limit = 20 } = options;
    
    // Find user passages for this passage
    const userPassages = await prisma.userPassage.findMany({
      where: { passageId },
      include: {
        user: {
          select: { id: true, username: true, name: true, profilePicture: true }
        },
        topics: {
          include: { topic: true }
        }
      },
      orderBy: { savedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });
    
    const total = await prisma.userPassage.count({
      where: { passageId }
    });
    
    return {
      users: userPassages.map(up => ({
        user: up.user,
        savedAt: up.savedAt,
        topics: up.topics.map(t => t.topic),
        notes: up.notes,
        isFavorite: up.isFavorite
      })),
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
}

module.exports = SearchService;