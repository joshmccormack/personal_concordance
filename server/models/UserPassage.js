const mongoose = require('mongoose');

const UserPassageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  passage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Passage',
    required: true
  },
  topics: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic'
  }],
  savedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [2000, 'Notes cannot be more than 2000 characters']
  },
  isFavorite: {
    type: Boolean,
    default: false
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
  privacy: {
    type: String,
    enum: ['public', 'private', 'friends'],
    default: 'public'
  }
});

// Compound index to ensure unique user-passage combinations
UserPassageSchema.index({ user: 1, passage: 1 }, { unique: true });

// Index for better search performance
UserPassageSchema.index({ user: 1 });
UserPassageSchema.index({ passage: 1 });
UserPassageSchema.index({ topics: 1 });

module.exports = mongoose.model('UserPassage', UserPassageSchema);