# PostgreSQL Migration Plan

## Overview

This document outlines the plan to migrate the Personal Concordance Application from MongoDB/Mongoose to PostgreSQL/Prisma. The DOCUMENTATION.md has been updated to reflect the target PostgreSQL architecture.

## Current State

### Database
- **Current**: MongoDB 6+ with Mongoose 8+ ODM
- **Target**: PostgreSQL 15+ with Prisma 5+ ORM

### Implementation Status

| Feature | MongoDB Status | PostgreSQL Migration Required |
|---------|---------------|------------------------------|
| Authentication | ✅ Fully Built | Yes - convert User model |
| Users | ✅ Fully Built | Yes - convert User queries |
| Topics | ✅ Fully Built | Yes - convert Topic model |
| Notifications | ✅ Fully Built | Yes - convert Notification model |
| Search | ✅ Fully Built | Yes - convert SearchService |
| Passages | ❌ Stub Only | Yes - implement with Prisma |
| Uploads | ✅ Fully Built | Yes - convert to Prisma |
| Export | ✅ Fully Built | Yes - convert to Prisma |

## Migration Steps

### Phase 1: Setup and Infrastructure

#### 1.1 Install Prisma Dependencies
- [ ] Add `prisma` and `@prisma/client` to package.json
- [ ] Remove `mongoose` from dependencies
- [ ] Initialize Prisma: `npx prisma init`

#### 1.2 Create Prisma Schema
- [ ] Create `prisma/schema.prisma` with all models defined in DOCUMENTATION.md
- [ ] Configure PostgreSQL datasource with DATABASE_URL
- [ ] Set up generator for Prisma Client

#### 1.3 Environment Configuration
- [ ] Update `.env` to use `DATABASE_URL` instead of `MONGODB_URI`
- [ ] Update `server/config/config.js` for PostgreSQL connection

### Phase 2: Database Migration

#### 2.1 Create Database
- [ ] Create PostgreSQL database: `createdb personal_concordance`
- [ ] Run initial migration: `npx prisma migrate dev --name init`

#### 2.2 Data Migration (if needed)
- [ ] Export existing MongoDB data
- [ ] Transform data for PostgreSQL schema
- [ ] Import data into PostgreSQL

### Phase 3: Model Conversion

#### 3.1 User Model
- [ ] Convert `server/models/User.js` to Prisma schema
- [ ] Update password hashing to work with Prisma middleware
- [ ] File to modify: `server/models/User.js` → remove, use Prisma client

#### 3.2 Passage Model
- [ ] Convert `server/models/Passage.js` to Prisma schema
- [ ] Handle embedded highlights and tags as separate tables
- [ ] File to modify: `server/models/Passage.js` → remove, use Prisma client

#### 3.3 Topic Model
- [ ] Convert `server/models/Topic.js` to Prisma schema
- [ ] Handle embedded sharedWith and attribution as separate tables/fields
- [ ] File to modify: `server/models/Topic.js` → remove, use Prisma client

#### 3.4 UserPassage Model
- [ ] Convert `server/models/UserPassage.js` to Prisma schema
- [ ] Handle embedded highlights and tags as separate tables
- [ ] File to modify: `server/models/UserPassage.js` → remove, use Prisma client

#### 3.5 UserTopic Model
- [ ] Convert `server/models/UserTopic.js` to Prisma schema
- [ ] File to modify: `server/models/UserTopic.js` → remove, use Prisma client

#### 3.6 Notification Model
- [ ] Convert `server/models/Notification.js` to Prisma schema
- [ ] File to modify: `server/models/Notification.js` → remove, use Prisma client

### Phase 4: Controller Updates

#### 4.1 Auth Controller
**File:** `server/controllers/auth.js`

Current MongoDB implementation:
```javascript
// Mongoose queries
const userExists = await User.findOne({ $or: [{ email }, { username }] });
const user = await User.create({ username, email, password, name });
```

Prisma conversion:
```javascript
// Prisma queries
const userExists = await prisma.user.findFirst({
  where: {
    OR: [{ email }, { username }]
  }
});
const user = await prisma.user.create({
  data: { username, email, password, name }
});
```

Tasks:
- [ ] Replace `User.findOne()` with `prisma.user.findFirst()`
- [ ] Replace `User.create()` with `prisma.user.create()`
- [ ] Update password comparison logic (move from Mongoose methods to separate utility)
- [ ] Update token generation to use Prisma user ID

#### 4.2 Users Controller
**File:** `server/controllers/users.js`

Current MongoDB implementation:
```javascript
const user = await User.findById(req.params.id).select('-password');
const passageCount = await UserPassage.countDocuments({ user: user._id });
const userPassages = await UserPassage.find({ user: user._id })
  .populate('passage')
  .populate('topics');
```

Prisma conversion:
```javascript
const user = await prisma.user.findUnique({
  where: { id: req.params.id },
  select: { password: false }
});
const passageCount = await prisma.userPassage.count({
  where: { userId: user.id }
});
const userPassages = await prisma.userPassage.findMany({
  where: { userId: user.id },
  include: {
    passage: true,
    topics: true
  }
});
```

Tasks:
- [ ] Replace `User.findById()` with `prisma.user.findUnique()`
- [ ] Replace `UserPassage.countDocuments()` with `prisma.userPassage.count()`
- [ ] Replace `UserPassage.find()` with `prisma.userPassage.findMany()`
- [ ] Update `.populate()` to `.include()`
- [ ] Update `.select('-password')` to `select: { password: false }`
- [ ] Update all filter queries to use Prisma where syntax

#### 4.3 Topics Controller
**File:** `server/controllers/topics.js`

Current MongoDB implementation:
```javascript
const topics = await Topic.find().sort({ name: 1 });
const existingTopic = await Topic.findOne({ name });
const topic = await Topic.findById(req.params.id)
  .populate('createdBy', 'username email');
```

Prisma conversion:
```javascript
const topics = await prisma.topic.findMany({
  orderBy: { name: 'asc' }
});
const existingTopic = await prisma.topic.findFirst({
  where: { name }
});
const topic = await prisma.topic.findUnique({
  where: { id: req.params.id },
  include: {
    user: { select: { username: true, email: true } }
  }
});
```

Tasks:
- [ ] Replace `Topic.find()` with `prisma.topic.findMany()`
- [ ] Replace `Topic.findOne()` with `prisma.topic.findFirst()`
- [ ] Replace `Topic.findById()` with `prisma.topic.findUnique()`
- [ ] Replace `Topic.create()` with `prisma.topic.create()`
- [ ] Replace `topic.save()` with `prisma.topic.update()`
- [ ] Replace `topic.remove()` with `prisma.topic.delete()`
- [ ] Update `.populate()` to `.include()`
- [ ] Update sort syntax from `{ name: 1 }` to `{ name: 'asc' }`

#### 4.4 Passages Controller
**File:** `server/controllers/passages.js`

Currently returns 501 stubs. Implement with Prisma:

```javascript
// createPassage
const passage = await prisma.passage.create({
  data: {
    reference,
    text,
    version: version || 'ESV',
    language: language || 'en',
    book,
    chapter,
    verseStart,
    verseEnd,
    createdBy: req.user.id,
    isPublic: isPublic ?? true,
    notes
  },
  include: {
    user: { select: { id: true, username: true, email: true } }
  }
});

// getPassageById
const passage = await prisma.passage.findUnique({
  where: { id: req.params.id },
  include: {
    user: { select: { id: true, username: true } }
  }
});

// updatePassage
const passage = await prisma.passage.update({
  where: { id: req.params.id },
  data: { notes, isPublic }
});

// deletePassage
await prisma.passage.delete({ where: { id: req.params.id } });

// getPassageTopics
const userPassages = await prisma.userPassage.findMany({
  where: { passageId: req.params.id },
  include: { topics: true }
});

// getUsersWhoSavedPassage
const userPassages = await prisma.userPassage.findMany({
  where: { passageId: req.params.id },
  include: {
    user: { select: { id: true, username: true, profilePicture: true } },
    topics: true
  }
});
```

Tasks:
- [ ] Implement `createPassage` with Prisma
- [ ] Implement `getPassageById` with Prisma
- [ ] Implement `updatePassage` with Prisma
- [ ] Implement `deletePassage` with Prisma (cascade deletes)
- [ ] Implement `getPassageTopics` with Prisma
- [ ] Implement `getUsersWhoSavedPassage` with Prisma

#### 4.5 Search Controller and Service
**File:** `server/services/searchService.js`

Current MongoDB implementation:
```javascript
// Text search
const passages = await Passage.find({ $text: { $search: query } })
  .sort({ _id: -1 })
  .skip((page - 1) * limit)
  .limit(limit)
  .populate('createdBy', 'username name');

// Regex search
const users = await User.find({
  $or: [
    { username: { $regex: query, $options: 'i' } },
    { name: { $regex: query, $options: 'i' } }
  ]
});
```

Prisma conversion:
```javascript
// Full-text search (PostgreSQL)
const passages = await prisma.passage.findMany({
  where: {
    text: { search: query }
  },
  orderBy: { createdAt: 'desc' },
  skip: (page - 1) * limit,
  take: limit,
  include: {
    user: { select: { id: true, username: true, name: true } }
  }
});

// Case-insensitive search
const users = await prisma.user.findMany({
  where: {
    OR: [
      { username: { contains: query, mode: 'insensitive' } },
      { name: { contains: query, mode: 'insensitive' } }
    ]
  }
});
```

Tasks:
- [ ] Replace `$text: { $search: query }` with PostgreSQL full-text search
- [ ] Replace `$regex` with `{ contains: query, mode: 'insensitive' }`
- [ ] Replace `$or` with Prisma `OR` syntax
- [ ] Replace `.skip()` and `.limit()` with `skip` and `take`
- [ ] Update pagination logic
- [ ] Replace `countDocuments()` with `count()`

#### 4.6 Notifications Controller
**File:** `server/controllers/notifications.js`

Current MongoDB implementation:
```javascript
const notifications = await Notification.find(query)
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(parseInt(limit))
  .populate('createdBy', 'username email');

await Notification.updateMany(
  { userId, isRead: false },
  { $set: { isRead: true } }
);
```

Prisma conversion:
```javascript
const notifications = await prisma.notification.findMany({
  where: query,
  orderBy: { createdAt: 'desc' },
  skip: (page - 1) * limit,
  take: parseInt(limit),
  include: {
    sender: { select: { username: true, email: true } }
  }
});

await prisma.notification.updateMany({
  where: { userId, isRead: false },
  data: { isRead: true }
});
```

Tasks:
- [ ] Replace `Notification.find()` with `prisma.notification.findMany()`
- [ ] Replace `Notification.findById()` with `prisma.notification.findUnique()`
- [ ] Replace `Notification.updateMany()` with `prisma.notification.updateMany()`
- [ ] Replace `notification.save()` with `prisma.notification.update()`
- [ ] Replace `notification.remove()` with `prisma.notification.delete()`
- [ ] Update `.populate()` to `.include()`

#### 4.7 Upload Routes
**File:** `server/routes/uploads.js`

Current MongoDB implementation:
```javascript
const existingPassage = await Passage.findOne({
  reference: passage.reference,
  version: passage.version,
  language: passage.language
});

const savedPassage = new Passage(passage);
await savedPassage.save();

const userPassage = new UserPassage({
  user: req.user._id,
  passage: savedPassage._id
});
await userPassage.save();
```

Prisma conversion:
```javascript
const existingPassage = await prisma.passage.findFirst({
  where: {
    reference: passage.reference,
    version: passage.version,
    language: passage.language
  }
});

const savedPassage = await prisma.passage.create({
  data: passage
});

const userPassage = await prisma.userPassage.create({
  data: {
    userId: req.user.id,
    passageId: savedPassage.id
  }
});
```

Tasks:
- [ ] Replace `Passage.findOne()` with `prisma.passage.findFirst()`
- [ ] Replace `new Passage()` and `.save()` with `prisma.passage.create()`
- [ ] Replace `new UserPassage()` and `.save()` with `prisma.userPassage.create()`
- [ ] Update ID references from `_id` to `id`

#### 4.8 Export Controller and Service
**File:** `server/services/exportService.js`

Current MongoDB implementation:
```javascript
const userPassages = await UserPassage.find({ user: userId })
  .populate('passage')
  .populate('topics');

const userTopics = await UserTopic.find({ user: userId })
  .populate('topic');
```

Prisma conversion:
```javascript
const userPassages = await prisma.userPassage.findMany({
  where: { userId },
  include: {
    passage: true,
    topics: true
  }
});

const userTopics = await prisma.userTopic.findMany({
  where: { userId },
  include: {
    topic: true
  }
});
```

Tasks:
- [ ] Replace all `find()` with `findMany()`
- [ ] Replace all `findOne()` with `findFirst()`
- [ ] Update `.populate()` to `.include()`
- [ ] Update ID references from `_id` to `id`

### Phase 5: Server Configuration

#### 5.1 Database Connection
**File:** `server/server.js`

Current MongoDB implementation:
```javascript
const mongoose = require('mongoose');

const connectWithTimeout = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
  }
};
```

Prisma conversion:
```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Test connection
const testConnection = async () => {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL via Prisma');
  } catch (err) {
    console.error('PostgreSQL connection error:', err.message);
  }
};

// Make prisma available globally
global.prisma = prisma;
```

Tasks:
- [ ] Remove mongoose import and connection
- [ ] Add PrismaClient initialization
- [ ] Export prisma for use in controllers
- [ ] Update graceful shutdown handling

#### 5.2 Middleware Updates
**File:** `server/middleware/auth.js`

Tasks:
- [ ] Update user lookup to use Prisma
- [ ] Replace `User.findById()` with `prisma.user.findUnique()`

### Phase 6: Testing and Validation

#### 6.1 Unit Tests
- [ ] Update `server/test/` files for Prisma
- [ ] Add database cleanup between tests
- [ ] Mock Prisma client for unit tests

#### 6.2 Integration Testing
- [ ] Test all API endpoints
- [ ] Verify authentication flow
- [ ] Test CRUD operations for all models
- [ ] Test search functionality
- [ ] Test file upload functionality
- [ ] Test export functionality

#### 6.3 Performance Testing
- [ ] Verify index performance
- [ ] Test full-text search performance
- [ ] Compare query performance with MongoDB

### Phase 7: Cleanup

#### 7.1 Remove Old Files
- [ ] Delete `server/models/User.js`
- [ ] Delete `server/models/Passage.js`
- [ ] Delete `server/models/Topic.js`
- [ ] Delete `server/models/UserPassage.js`
- [ ] Delete `server/models/UserTopic.js`
- [ ] Delete `server/models/Notification.js`
- [ ] Delete `server/models/BibleVersion.js`
- [ ] Remove mongoose from package.json

#### 7.2 Update Documentation
- [ ] Verify DOCUMENTATION.md is accurate
- [ ] Update API_DOCUMENTATION.md if needed
- [ ] Update DEVELOPMENT_GUIDE.md if needed

## Key Differences: MongoDB vs PostgreSQL

### Query Translation Examples

| MongoDB (Mongoose) | PostgreSQL (Prisma) |
|-------------------|---------------------|
| `User.findById(id)` | `prisma.user.findUnique({ where: { id } })` |
| `User.findOne({ email })` | `prisma.user.findFirst({ where: { email } })` |
| `User.create(data)` | `prisma.user.create({ data })` |
| `User.findByIdAndUpdate(id, data)` | `prisma.user.update({ where: { id }, data })` |
| `User.findByIdAndDelete(id)` | `prisma.user.delete({ where: { id } })` |
| `.populate('field')` | `.include({ field: true })` |
| `.select('-password')` | `.select({ password: false })` |
| `{ $or: [...] }` | `{ OR: [...] }` |
| `{ $regex: query, $options: 'i' }` | `{ contains: query, mode: 'insensitive' }` |
| `{ $text: { $search: query } }` | `{ text: { search: query } }` |
| `.skip(n).limit(m)` | `skip: n, take: m` |
| `.sort({ field: 1 })` | `orderBy: { field: 'asc' }` |
| `countDocuments()` | `count()` |
| `new Model().save()` | `prisma.model.create({ data })` |
| `doc.remove()` | `prisma.model.delete({ where })` |

### Schema Differences

| MongoDB Feature | PostgreSQL Equivalent |
|----------------|----------------------|
| Embedded documents | Separate tables with foreign keys |
| Arrays | Junction tables or array columns |
| ObjectId | UUID |
| `createdAt: { type: Date, default: Date.now }` | `createdAt DateTime @default(now())` |
| Indexes in schema | Indexes in Prisma schema or migration |
| Schema methods | Utility functions |
| Pre-save hooks | Prisma middleware or app-level logic |

## Risks and Mitigations

### Risk: Data Loss During Migration
- **Mitigation**: Create backup of MongoDB data before migration
- **Mitigation**: Test migration on a staging environment first

### Risk: Downtime During Migration
- **Mitigation**: Plan migration during low-traffic period
- **Mitigation**: Have rollback plan ready

### Risk: Query Performance Differences
- **Mitigation**: Create appropriate indexes in PostgreSQL
- **Mitigation**: Test and optimize queries before deployment

### Risk: Application Errors
- **Mitigation**: Comprehensive testing before deployment
- **Mitigation**: Feature flags for gradual rollout

## Dependencies

### New Dependencies
- `prisma` - Prisma CLI
- `@prisma/client` - Prisma Client

### Dependencies to Remove
- `mongoose` - MongoDB ODM

## Success Criteria

- [ ] All existing functionality works with PostgreSQL
- [ ] All tests pass
- [ ] Performance is equal or better than MongoDB
- [ ] No data loss during migration
- [ ] Documentation is accurate and complete
