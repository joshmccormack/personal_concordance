// Passage controller with Prisma
const asyncHandler = require('express-async-handler');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// @desc    Create a new passage
// @route   POST /api/passages
// @access  Private
const createPassage = asyncHandler(async (req, res) => {
  const { 
    reference, 
    text, 
    version, 
    language, 
    book, 
    chapter, 
    verseStart, 
    verseEnd, 
    notes, 
    isPublic,
    tags 
  } = req.body;

  // Validate required fields
  if (!reference || !text || !book || chapter === undefined || verseStart === undefined) {
    res.status(400);
    throw new Error('Please provide reference, text, book, chapter, and verseStart');
  }

  // Create passage with Prisma
  const passage = await prisma.passage.create({
    data: {
      reference,
      text,
      version: version || 'ESV',
      language: language || 'en',
      book,
      chapter: parseInt(chapter),
      verseStart: parseInt(verseStart),
      verseEnd: verseEnd ? parseInt(verseEnd) : null,
      createdBy: req.user.id,
      isPublic: isPublic ?? true,
      notes: notes || null,
      // Create tags if provided
      ...(tags && tags.length > 0 && {
        tags: {
          create: tags.map(tag => ({ tag }))
        }
      })
    },
    include: {
      user: {
        select: { id: true, username: true, email: true }
      },
      tags: true
    }
  });

  // Create UserPassage relationship for the creator
  await prisma.userPassage.create({
    data: {
      userId: req.user.id,
      passageId: passage.id,
      savedAt: new Date()
    }
  });

  res.status(201).json(passage);
});

// @desc    Get passage by ID
// @route   GET /api/passages/:id
// @access  Public (with privacy checks)
const getPassageById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const passage = await prisma.passage.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, username: true, name: true }
      },
      tags: true,
      highlights: true
    }
  });

  if (!passage) {
    res.status(404);
    throw new Error('Passage not found');
  }

  // Check visibility permissions
  if (!passage.isPublic) {
    // If passage is private, only creator can view
    if (!req.user || req.user.id !== passage.createdBy) {
      res.status(403);
      throw new Error('Not authorized to view this passage');
    }
  }

  // Get user-specific data if logged in
  let userPassage = null;
  if (req.user) {
    userPassage = await prisma.userPassage.findUnique({
      where: {
        userId_passageId: {
          userId: req.user.id,
          passageId: id
        }
      },
      include: {
        topics: true
      }
    });
  }

  res.json({
    ...passage,
    savedByUser: !!userPassage,
    userTopics: userPassage?.topics || [],
    userNotes: userPassage?.notes || null
  });
});

// @desc    Update passage
// @route   PUT /api/passages/:id
// @access  Private
const updatePassage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { notes, isPublic, tags } = req.body;

  // Check if passage exists
  const passage = await prisma.passage.findUnique({
    where: { id }
  });

  if (!passage) {
    res.status(404);
    throw new Error('Passage not found');
  }

  // Check if user is the creator
  if (passage.createdBy !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to update this passage');
  }

  // Update passage
  const updatedPassage = await prisma.passage.update({
    where: { id },
    data: {
      notes: notes !== undefined ? notes : passage.notes,
      isPublic: isPublic !== undefined ? isPublic : passage.isPublic,
      updatedAt: new Date()
    },
    include: {
      user: {
        select: { id: true, username: true }
      },
      tags: true
    }
  });

  // Update tags if provided
  if (tags && Array.isArray(tags)) {
    // Delete existing tags
    await prisma.passageTag.deleteMany({
      where: { passageId: id }
    });

    // Create new tags
    if (tags.length > 0) {
      await prisma.passageTag.createMany({
        data: tags.map(tag => ({ passageId: id, tag }))
      });
    }
  }

  res.json(updatedPassage);
});

// @desc    Delete passage
// @route   DELETE /api/passages/:id
// @access  Private
const deletePassage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if passage exists
  const passage = await prisma.passage.findUnique({
    where: { id }
  });

  if (!passage) {
    res.status(404);
    throw new Error('Passage not found');
  }

  // Check if user is the creator
  if (passage.createdBy !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to delete this passage');
  }

  // Delete associated UserPassage records (cascade should handle this, but explicit for safety)
  await prisma.userPassage.deleteMany({
    where: { passageId: id }
  });

  // Delete associated highlights
  await prisma.passageHighlight.deleteMany({
    where: { passageId: id }
  });

  // Delete associated tags
  await prisma.passageTag.deleteMany({
    where: { passageId: id }
  });

  // Delete passage
  await prisma.passage.delete({
    where: { id }
  });

  res.json({ message: 'Passage removed successfully' });
});

// @desc    Get topics associated with a passage
// @route   GET /api/passages/:id/topics
// @access  Public (with privacy checks)
const getPassageTopics = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if passage exists
  const passage = await prisma.passage.findUnique({
    where: { id }
  });

  if (!passage) {
    res.status(404);
    throw new Error('Passage not found');
  }

  // Find all UserPassage records for this passage
  const userPassages = await prisma.userPassage.findMany({
    where: { passageId: id },
    include: {
      topics: {
        include: {
          topic: {
            include: {
              user: {
                select: { id: true, username: true }
              }
            }
          }
        }
      },
      user: {
        select: { id: true, username: true }
      }
    }
  });

  // Extract unique topics
  const topicsMap = new Map();
  userPassages.forEach(up => {
    up.topics.forEach(t => {
      if (!topicsMap.has(t.topic.id)) {
        topicsMap.set(t.topic.id, {
          id: t.topic.id,
          name: t.topic.name,
          description: t.topic.description,
          color: t.topic.color,
          createdBy: t.topic.user,
          savedBy: up.user
        });
      }
    });
  });

  res.json(Array.from(topicsMap.values()));
});

// @desc    Get users who saved a passage
// @route   GET /api/passages/:id/users
// @access  Public (with privacy checks)
const getUsersWhoSavedPassage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 20 } = req.query;

  // Check if passage exists
  const passage = await prisma.passage.findUnique({
    where: { id }
  });

  if (!passage) {
    res.status(404);
    throw new Error('Passage not found');
  }

  // Find all UserPassage records for this passage
  const userPassages = await prisma.userPassage.findMany({
    where: { passageId: id },
    include: {
      user: {
        select: { 
          id: true, 
          username: true, 
          name: true, 
          profilePicture: true,
          sharePassages: true,
          shareProfile: true
        }
      },
      topics: {
        include: {
          topic: {
            select: { id: true, name: true, color: true }
          }
        }
      }
    },
    orderBy: { savedAt: 'desc' },
    skip: (parseInt(page) - 1) * parseInt(limit),
    take: parseInt(limit)
  });

  // Get total count
  const total = await prisma.userPassage.count({
    where: { passageId: id }
  });

  // Filter based on privacy settings
  const filteredUsers = userPassages
    .filter(up => up.user.sharePassages && up.user.shareProfile)
    .map(up => ({
      user: {
        id: up.user.id,
        username: up.user.username,
        name: up.user.name,
        profilePicture: up.user.profilePicture
      },
      savedAt: up.savedAt,
      topics: up.topics.map(t => t.topic),
      notes: up.notes,
      isFavorite: up.isFavorite
    }));

  res.json({
    users: filteredUsers,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / parseInt(limit))
  });
});

module.exports = {
  createPassage,
  getPassageById,
  updatePassage,
  deletePassage,
  getPassageTopics,
  getUsersWhoSavedPassage
};