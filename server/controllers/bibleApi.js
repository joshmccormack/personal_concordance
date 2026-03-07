/**
 * Bible API Controller
 * Handles requests for fetching Bible passages from external APIs
 */

const asyncHandler = require('express-async-handler');
const BibleApiService = require('../services/bibleApiService');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * @desc    Get available Bible translations
 * @route   GET /api/bible/translations
 * @access  Public
 */
const getAvailableTranslations = asyncHandler(async (req, res) => {
  const translations = BibleApiService.getAvailableTranslations();
  res.json({
    success: true,
    count: translations.length,
    translations
  });
});

/**
 * @desc    Fetch a passage from the Bible API
 * @route   GET /api/bible/passage
 * @access  Public
 */
const fetchPassage = asyncHandler(async (req, res) => {
  const { reference, translation = 'KJV' } = req.query;

  if (!reference) {
    res.status(400);
    throw new Error('Reference parameter is required');
  }

  const passage = await BibleApiService.fetchPassage(reference, translation);
  
  res.json({
    success: true,
    passage
  });
});

/**
 * @desc    Fetch a chapter from the Bible API
 * @route   GET /api/bible/chapter
 * @access  Public
 */
const fetchChapter = asyncHandler(async (req, res) => {
  const { book, chapter, translation = 'KJV' } = req.query;

  if (!book || !chapter) {
    res.status(400);
    throw new Error('Book and chapter parameters are required');
  }

  const chapterData = await BibleApiService.fetchChapter(book, parseInt(chapter), translation);
  
  res.json({
    success: true,
    chapter: chapterData
  });
});

/**
 * @desc    Fetch and save a passage to user's collection
 * @route   POST /api/bible/save-passage
 * @access  Private
 */
const savePassage = asyncHandler(async (req, res) => {
  const { reference, translation = 'KJV', notes, topics } = req.body;

  if (!reference) {
    res.status(400);
    throw new Error('Reference is required');
  }

  // Fetch passage from Bible API
  const passageData = await BibleApiService.fetchPassage(reference, translation);

  // Check if passage already exists in database
  let passage = await prisma.passage.findFirst({
    where: {
      reference: passageData.reference,
      version: passageData.version,
      language: passageData.language
    }
  });

  // Create passage if it doesn't exist
  if (!passage) {
    passage = await prisma.passage.create({
      data: {
        reference: passageData.reference,
        text: passageData.text,
        version: passageData.version,
        language: passageData.language,
        book: passageData.book,
        chapter: passageData.chapter,
        verseStart: passageData.verseStart,
        verseEnd: passageData.verseEnd,
        createdBy: req.user.id,
        isPublic: false,
        notes: notes || null
      }
    });
  }

  // Check if user already has this passage
  const existingUserPassage = await prisma.userPassage.findUnique({
    where: {
      userId_passageId: {
        userId: req.user.id,
        passageId: passage.id
      }
    }
  });

  if (existingUserPassage) {
    res.status(400);
    throw new Error('You have already saved this passage');
  }

  // Create UserPassage relationship
  const userPassage = await prisma.userPassage.create({
    data: {
      userId: req.user.id,
      passageId: passage.id,
      savedAt: new Date(),
      notes: notes || null
    }
  });

  // Add topics if provided
  if (topics && Array.isArray(topics) && topics.length > 0) {
    for (const topicId of topics) {
      await prisma.userPassageTopic.create({
        data: {
          userPassageId: userPassage.id,
          topicId
        }
      });
    }
  }

  res.status(201).json({
    success: true,
    message: 'Passage saved successfully',
    passage: {
      ...passage,
      translationName: passageData.translationName
    },
    userPassage
  });
});

/**
 * @desc    Fetch and save multiple passages from a chapter
 * @route   POST /api/bible/save-chapter
 * @access  Private
 */
const saveChapter = asyncHandler(async (req, res) => {
  const { book, chapter, translation = 'KJV', topics } = req.body;

  if (!book || !chapter) {
    res.status(400);
    throw new Error('Book and chapter are required');
  }

  // Fetch chapter from Bible API
  const chapterData = await BibleApiService.fetchChapter(book, parseInt(chapter), translation);

  // Create passage if it doesn't exist
  let passage = await prisma.passage.findFirst({
    where: {
      reference: chapterData.reference,
      version: chapterData.version,
      language: chapterData.language
    }
  });

  if (!passage) {
    passage = await prisma.passage.create({
      data: {
        reference: chapterData.reference,
        text: chapterData.text,
        version: chapterData.version,
        language: chapterData.language,
        book: chapterData.book,
        chapter: chapterData.chapter,
        verseStart: chapterData.verseStart,
        verseEnd: chapterData.verseEnd,
        createdBy: req.user.id,
        isPublic: false
      }
    });
  }

  // Check if user already has this passage
  const existingUserPassage = await prisma.userPassage.findUnique({
    where: {
      userId_passageId: {
        userId: req.user.id,
        passageId: passage.id
      }
    }
  });

  if (existingUserPassage) {
    res.status(400);
    throw new Error('You have already saved this chapter');
  }

  // Create UserPassage relationship
  const userPassage = await prisma.userPassage.create({
    data: {
      userId: req.user.id,
      passageId: passage.id,
      savedAt: new Date()
    }
  });

  // Add topics if provided
  if (topics && Array.isArray(topics) && topics.length > 0) {
    for (const topicId of topics) {
      await prisma.userPassageTopic.create({
        data: {
          userPassageId: userPassage.id,
          topicId
        }
      });
    }
  }

  res.status(201).json({
    success: true,
    message: 'Chapter saved successfully',
    passage: {
      ...passage,
      translationName: chapterData.translationName
    },
    userPassage
  });
});

module.exports = {
  getAvailableTranslations,
  fetchPassage,
  fetchChapter,
  savePassage,
  saveChapter
};
