const mongoose = require('mongoose');

const PassageSchema = new mongoose.Schema({
  reference: {
    type: String,
    required: [true, 'Please provide a passage reference'],
    trim: true
  },
  text: {
    type: String,
    required: [true, 'Please provide passage text'],
    trim: true
  },
  version: {
    type: String,
    required: [true, 'Please provide Bible version'],
    trim: true,
    default: 'ESV'
  },
  language: {
    type: String,
    required: [true, 'Please provide language'],
    trim: true,
    default: 'en'
  },
  book: {
    type: String,
    required: [true, 'Please provide book name'],
    trim: true
  },
  chapter: {
    type: Number,
    required: [true, 'Please provide chapter number']
  },
  verseStart: {
    type: Number,
    required: [true, 'Please provide starting verse']
  },
  verseEnd: {
    type: Number,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [2000, 'Notes cannot be more than 2000 characters']
  },
  highlights: [{
    text: String,
    color: {
      type: String,
      default: 'yellow'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  attribution: {
    originalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    copiedFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    attributionNotes: String
  }
});

// Update updatedAt before saving
PassageSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better search performance
PassageSchema.index({ reference: 1 });
PassageSchema.index({ text: 'text' });
PassageSchema.index({ book: 1, chapter: 1, verseStart: 1 });

module.exports = mongoose.model('Passage', PassageSchema);