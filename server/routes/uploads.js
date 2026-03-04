const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const FileUploadService = require('../services/fileUpload');
const BibleParser = require('../services/bibleParser');
const { PrismaClient } = require('@prisma/client');
const asyncHandler = require('express-async-handler');

const prisma = new PrismaClient();

// Initialize upload middleware
const upload = FileUploadService.getUploadMiddleware();

// @desc    Upload and parse Bible text file
// @route   POST /api/uploads/bible
// @access  Private
router.post('/bible', protect, upload.single('bibleFile'), asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  try {
    // Get text from uploaded file
    const bibleText = await FileUploadService.getTextFromFile(req.file);
    
    // Parse the Bible text
    const version = req.body.version || 'ESV';
    const language = req.body.language || 'en';
    
    if (!BibleParser.isValidVersion(version)) {
      res.status(400);
      throw new Error('Invalid Bible version');
    }
    
    if (!BibleParser.isValidLanguage(language)) {
      res.status(400);
      throw new Error('Invalid language');
    }
    
    const passages = BibleParser.parseBibleText(bibleText, version, language);
    
    if (passages.length === 0) {
      res.status(400);
      throw new Error('No passages found in the uploaded text');
    }
    
    // Save passages to database
    const savedPassages = [];
    for (const passage of passages) {
      // Check if passage already exists
      const existingPassage = await prisma.passage.findFirst({
        where: {
          reference: passage.reference,
          version: passage.version,
          language: passage.language
        }
      });
      
      let savedPassage;
      if (existingPassage) {
        savedPassage = existingPassage;
      } else {
        // Create new passage
        savedPassage = await prisma.passage.create({
          data: {
            reference: passage.reference,
            text: passage.text,
            version: passage.version,
            language: passage.language,
            book: passage.book,
            chapter: passage.chapter,
            verseStart: passage.verseStart,
            verseEnd: passage.verseEnd,
            createdBy: req.user.id
          }
        });
      }
      
      // Create UserPassage relationship
      const userPassage = await prisma.userPassage.create({
        data: {
          userId: req.user.id,
          passageId: savedPassage.id,
          savedAt: new Date()
        }
      });
      
      savedPassages.push({
        passage: savedPassage,
        userPassage
      });
    }
    
    // Clean up uploaded file
    await FileUploadService.cleanupUpload(req.file);
    
    res.status(201).json({
      message: 'Bible text uploaded and parsed successfully',
      count: savedPassages.length,
      passages: savedPassages.map(sp => ({
        id: sp.passage.id,
        reference: sp.passage.reference,
        text: sp.passage.text.substring(0, 100) + '...',
        version: sp.passage.version,
        language: sp.passage.language
      }))
    });
    
  } catch (error) {
    // Clean up uploaded file in case of error
    if (req.file) {
      try {
        await FileUploadService.cleanupUpload(req.file);
      } catch (cleanupError) {
        console.error('Error cleaning up upload:', cleanupError);
      }
    }
    throw error;
  }
}));

// @desc    Upload Bible text directly (without file)
// @route   POST /api/uploads/bible-text
// @access  Private
router.post('/bible-text', protect, asyncHandler(async (req, res) => {
  const { text, version, language } = req.body;
  
  if (!text) {
    res.status(400);
    throw new Error('No text provided');
  }
  
  const parsedVersion = version || 'ESV';
  const parsedLanguage = language || 'en';
  
  if (!BibleParser.isValidVersion(parsedVersion)) {
    res.status(400);
    throw new Error('Invalid Bible version');
  }
  
  if (!BibleParser.isValidLanguage(parsedLanguage)) {
    res.status(400);
    throw new Error('Invalid language');
  }
  
  const passages = BibleParser.parseBibleText(text, parsedVersion, parsedLanguage);
  
  if (passages.length === 0) {
    res.status(400);
    throw new Error('No passages found in the provided text');
  }
  
  // Save passages to database
  const savedPassages = [];
  for (const passage of passages) {
    // Check if passage already exists
    const existingPassage = await prisma.passage.findFirst({
      where: {
        reference: passage.reference,
        version: passage.version,
        language: passage.language
      }
    });
    
    let savedPassage;
    if (existingPassage) {
      savedPassage = existingPassage;
    } else {
      // Create new passage
      savedPassage = await prisma.passage.create({
        data: {
          reference: passage.reference,
          text: passage.text,
          version: passage.version,
          language: passage.language,
          book: passage.book,
          chapter: passage.chapter,
          verseStart: passage.verseStart,
          verseEnd: passage.verseEnd,
          createdBy: req.user.id
        }
      });
    }
    
    // Create UserPassage relationship
    const userPassage = await prisma.userPassage.create({
      data: {
        userId: req.user.id,
        passageId: savedPassage.id,
        savedAt: new Date()
      }
    });
    
    savedPassages.push({
      passage: savedPassage,
      userPassage
    });
  }
  
  res.status(201).json({
    message: 'Bible text parsed and saved successfully',
    count: savedPassages.length,
    passages: savedPassages.map(sp => ({
      id: sp.passage.id,
      reference: sp.passage.reference,
      text: sp.passage.text.substring(0, 100) + '...',
      version: sp.passage.version,
      language: sp.passage.language
    }))
  });
}));

module.exports = router;