# Personal Concordance Application - Documentation

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Technology Stack](#technology-stack)
5. [Setup and Installation](#setup-and-installation)
6. [API Documentation](#api-documentation)
7. [Frontend Components](#frontend-components)
8. [Database Schema](#database-schema)
9. [Configuration](#configuration)
10. [Usage Examples](#usage-examples)
11. [Future Enhancements](#future-enhancements)

## Overview

The Personal Concordance Application is a web-based platform for creating and managing personal concordances (topical indexes) of Bible passages. It allows users to organize, search, and share Bible verses with advanced features like text highlighting, topic organization, and collaborative sharing.

## Features

### User Management
- **Authentication**: Secure login/registration with JWT
- **User Profiles**: Customizable profiles with bio and preferences
- **Privacy Controls**: Granular control over what to share
- **Notification Settings**: Customize email and in-app notifications

### Bible Text Management
- **Text Upload**: Upload Bible text files (txt, pdf, docx, epub)
- **Text Parsing**: Automatic detection and parsing of Bible references
- **Passage Storage**: Organized storage with version and language support
- **Text Highlighting**: Multi-color highlighting with persistence

### Search and Discovery
- **Full-Text Search**: Search passages, topics, and users
- **Advanced Filters**: Filter by book, version, language, chapter range
- **Topic Exploration**: Browse topics and associated passages
- **User Discovery**: Find and follow other users

### Organization Features
- **Topic Management**: Create, edit, and organize topics hierarchically
- **Passage Tagging**: Assign passages to multiple topics
- **Notes and Annotations**: Add personal notes to passages
- **Favorites**: Mark important passages as favorites

### Social Features
- **Sharing**: Share passages and topics with other users
- **Taxonomy Copying**: Copy other users' topic structures
- **Attribution**: Proper attribution when copying content
- **Collaboration**: Shared topics with view/edit permissions

## Architecture

The application follows a **client-server architecture** with:

### Frontend (React/TypeScript)
- **Presentation Layer**: React components with TypeScript
- **State Management**: React Context for authentication
- **Routing**: React Router for navigation
- **API Communication**: Axios for HTTP requests
- **Styling**: CSS Modules for scoped styles

### Backend (Node.js/Express)
- **API Layer**: RESTful endpoints with Express
- **Business Logic**: Service layer for complex operations
- **Authentication**: JWT-based security
- **File Handling**: Multer for file uploads
- **Database**: PostgreSQL with Prisma ORM

### Database (PostgreSQL)
- **Relational Storage**: Structured tables with defined relationships
- **Indexing**: Optimized for search performance with B-tree and GIN indexes
- **Relationships**: Foreign key constraints with referential integrity
- **Full-Text Search**: Native PostgreSQL full-text search capabilities

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: React Context
- **Styling**: CSS Modules
- **Form Handling**: React Hooks

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express 4+
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 5+
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer
- **Validation**: Express-async-handler

### Development Tools
- **Build Tool**: Vite (for React)
- **Package Manager**: npm
- **Type Checking**: TypeScript
- **Linting**: ESLint
- **Formatting**: Prettier

## Setup and Installation

### Prerequisites
- Node.js 18+ installed
- PostgreSQL 15+ installed and running
- npm or yarn package manager

### Installation Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-repo/personal-concordance.git
   cd personal-concordance
   ```

2. **Install dependencies**:
   ```bash
   # Install server dependencies
   npm install
   
   # Install client dependencies
   cd client
   npm install
   cd ..
   ```

3. **Set up PostgreSQL database**:
   ```bash
   # Create database
   createdb personal_concordance
   
   # Or using psql
   psql -U postgres
   CREATE DATABASE personal_concordance;
   \q
   ```

4. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   # Server configuration
   PORT=5000
   NODE_ENV=development
   
   # Database configuration
   DATABASE_URL=postgresql://postgres:password@localhost:5432/personal_concordance
   
   # JWT configuration
   JWT_SECRET=your_secure_jwt_secret_here
   JWT_EXPIRES_IN=30d
   
   # File upload configuration
   UPLOAD_LIMIT=10mb
   MAX_FILE_SIZE=10485760
   
   # Frontend configuration
   CLIENT_URL=http://localhost:3000
   ```

5. **Run database migrations**:
   ```bash
   npx prisma migrate dev
   ```

6. **Create uploads directory**:
   ```bash
   mkdir uploads
   ```

7. **Start the development servers**:
   ```bash
   # Start both server and client
   npm run dev
   ```

8. **Access the application**:
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:5000/api`

## API Documentation

### Base URL
`http://localhost:5000/api`

### Authentication Routes

#### POST `/auth/register`
Register a new user

**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "name": "string (optional)"
}
```

**Response:**
```json
{
  "user": {
    "_id": "string",
    "username": "string",
    "email": "string",
    "name": "string",
    "token": "string"
  }
}
```

#### POST `/auth/login`
Login existing user

**Request Body:**
```json
{
  "emailOrUsername": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "user": {
    "_id": "string",
    "username": "string",
    "email": "string",
    "name": "string",
    "token": "string"
  }
}
```

#### POST `/auth/logout`
Logout current user

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

#### GET `/auth/me`
Get current user information

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "_id": "string",
  "username": "string",
  "email": "string",
  "name": "string",
  "bio": "string",
  "privacySettings": {
    "sharePassages": boolean,
    "shareTopics": boolean,
    "shareProfile": boolean
  }
}
```

### User Routes

#### GET `/users/:id`
Get user by ID

**Response:** User object

#### GET `/users/:id/profile`
Get user profile with statistics

**Response:**
```json
{
  "user": User,
  "stats": {
    "passageCount": number,
    "topicCount": number
  }
}
```

#### PUT `/users/:id`
Update user information

**Headers:** `Authorization: Bearer <token>`

**Request Body:** Partial user object

**Response:** Updated user object

### Passage Routes

#### POST `/passages`
Create new passage

**Headers:** `Authorization: Bearer <token>`

**Request Body:** Passage object

**Response:** Created passage

#### GET `/passages/:id`
Get passage by ID

**Response:** Passage object with user data

#### PUT `/passages/:id`
Update passage

**Headers:** `Authorization: Bearer <token>`

**Request Body:** Partial passage object

**Response:** Updated passage

#### GET `/passages/:id/topics`
Get topics associated with passage

**Response:** Array of topics

#### GET `/passages/:id/users`
Get users who saved this passage

**Response:** Array of user data with their topics and notes

### Topic Routes

#### POST `/topics`
Create new topic

**Headers:** `Authorization: Bearer <token>`

**Request Body:** Topic object

**Response:** Created topic

#### GET `/topics/:id`
Get topic by ID

**Response:** Topic object with passages

#### PUT `/topics/:id`
Update topic

**Headers:** `Authorization: Bearer <token>`

**Request Body:** Partial topic object

**Response:** Updated topic

#### POST `/topics/:id/copy`
Copy topic to current user

**Headers:** `Authorization: Bearer <token>`

**Request Body:** `{ copyPassages: boolean }`

**Response:** Copied topic

### Search Routes

#### GET `/search/passages`
Search passages

**Query Parameters:**
- `query`: Search string
- `page`: Page number
- `limit`: Results per page
- `includePrivate`: Include private passages

**Response:** Search results with pagination

#### GET `/search/passages/advanced`
Advanced passage search

**Query Parameters:**
- `query`: Search string
- `book`: Filter by book
- `version`: Filter by version
- `language`: Filter by language
- `minChapter`: Minimum chapter
- `maxChapter`: Maximum chapter
- `user`: Filter by user ID

**Response:** Search results with pagination

#### GET `/search/topics`
Search topics

**Query Parameters:**
- `query`: Search string
- `page`: Page number
- `limit`: Results per page

**Response:** Search results with pagination

#### GET `/search/users`
Search users

**Query Parameters:**
- `query`: Search string
- `page`: Page number
- `limit`: Results per page

**Response:** Search results with pagination

### Upload Routes

#### POST `/uploads/bible`
Upload Bible text file

**Headers:** `Authorization: Bearer <token>`

**Form Data:**
- `bibleFile`: File to upload
- `version`: Bible version
- `language`: Language code

**Response:** Upload results with parsed passages

#### POST `/uploads/bible-text`
Upload Bible text directly

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "text": "string",
  "version": "string",
  "language": "string"
}
```

**Response:** Upload results with parsed passages

## Frontend Components

### Core Components

#### `PassageView.tsx`
- Displays passage content with highlighting
- Shows associated topics and users
- Allows adding notes and assigning topics
- Interactive tabs for different views

#### `PassageHighlight.tsx`
- Text selection and highlighting
- Multiple color options
- Save and remove highlights
- Visual feedback for selections

#### `TopicView.tsx`
- Topic details and description
- Associated passages list
- Copy topic functionality
- Edit and delete options

#### `Search.tsx`
- Search interface with tabs
- Advanced filters for passages
- Results display with pagination
- Different result types

#### `Upload.tsx`
- File and text upload options
- Version and language selection
- Progress tracking
- Results display

#### `Profile.tsx`
- User information display
- Privacy and notification settings
- Edit profile functionality
- Account management

### Layout Components

#### `Layout.tsx`
- Main application layout
- Navigation header
- Authenticated routes
- Responsive design

#### `AuthContext.tsx`
- Authentication state management
- Login/registration logic
- Token management
- User data persistence

## Database Schema

### Prisma Schema Overview

The application uses Prisma ORM with PostgreSQL. The schema is defined in `prisma/schema.prisma`:

### User Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  bio TEXT,
  profile_picture VARCHAR(255) DEFAULT 'default-profile.png',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  share_passages BOOLEAN DEFAULT true,
  share_topics BOOLEAN DEFAULT true,
  share_profile BOOLEAN DEFAULT true,
  email_notifications BOOLEAN DEFAULT true,
  passage_shared_notify BOOLEAN DEFAULT true,
  topic_copied_notify BOOLEAN DEFAULT true
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

### Passage Table
```sql
CREATE TABLE passages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference VARCHAR(255) NOT NULL,
  text TEXT NOT NULL,
  version VARCHAR(10) NOT NULL DEFAULT 'ESV',
  language VARCHAR(5) NOT NULL DEFAULT 'en',
  book VARCHAR(50) NOT NULL,
  chapter INTEGER NOT NULL,
  verse_start INTEGER NOT NULL,
  verse_end INTEGER,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_public BOOLEAN DEFAULT true,
  notes TEXT
);

CREATE INDEX idx_passages_reference ON passages(reference);
CREATE INDEX idx_passages_book_chapter ON passages(book, chapter, verse_start);
CREATE INDEX idx_passages_text ON passages USING GIN(to_tsvector('english', text));
CREATE INDEX idx_passages_created_by ON passages(created_by);
```

### Passage Highlights Table
```sql
CREATE TABLE passage_highlights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passage_id UUID NOT NULL REFERENCES passages(id) ON DELETE CASCADE,
  text TEXT,
  color VARCHAR(20) DEFAULT 'yellow',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_highlights_passage ON passage_highlights(passage_id);
```

### Passage Tags Table
```sql
CREATE TABLE passage_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passage_id UUID NOT NULL REFERENCES passages(id) ON DELETE CASCADE,
  tag VARCHAR(100) NOT NULL,
  UNIQUE(passage_id, tag)
);

CREATE INDEX idx_passage_tags_passage ON passage_tags(passage_id);
CREATE INDEX idx_passage_tags_tag ON passage_tags(tag);
```

### Topic Table
```sql
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_public BOOLEAN DEFAULT true,
  parent_topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  color VARCHAR(7) DEFAULT '#4285F4',
  icon VARCHAR(50) DEFAULT 'tag',
  original_user_id UUID REFERENCES users(id),
  copied_from_user_id UUID REFERENCES users(id),
  attribution_notes TEXT,
  copied_at TIMESTAMP
);

CREATE INDEX idx_topics_name ON topics(name);
CREATE INDEX idx_topics_created_by ON topics(created_by);
CREATE INDEX idx_topics_search ON topics USING GIN(to_tsvector('english', name || ' ' || COALESCE(description, '')));
```

### Topic Passages Junction Table
```sql
CREATE TABLE topic_passages (
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  passage_id UUID NOT NULL REFERENCES passages(id) ON DELETE CASCADE,
  PRIMARY KEY (topic_id, passage_id)
);

CREATE INDEX idx_topic_passages_topic ON topic_passages(topic_id);
CREATE INDEX idx_topic_passages_passage ON topic_passages(passage_id);
```

### Topic Sharing Table
```sql
CREATE TABLE topic_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permission VARCHAR(10) DEFAULT 'view' CHECK (permission IN ('view', 'edit')),
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(topic_id, user_id)
);

CREATE INDEX idx_topic_shares_topic ON topic_shares(topic_id);
CREATE INDEX idx_topic_shares_user ON topic_shares(user_id);
```

### UserPassage Table
```sql
CREATE TABLE user_passages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  passage_id UUID NOT NULL REFERENCES passages(id) ON DELETE CASCADE,
  saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  is_favorite BOOLEAN DEFAULT false,
  privacy VARCHAR(10) DEFAULT 'public' CHECK (privacy IN ('public', 'private', 'friends')),
  UNIQUE(user_id, passage_id)
);

CREATE INDEX idx_user_passages_user ON user_passages(user_id);
CREATE INDEX idx_user_passages_passage ON user_passages(passage_id);
```

### UserPassage Highlights Table
```sql
CREATE TABLE user_passage_highlights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_passage_id UUID NOT NULL REFERENCES user_passages(id) ON DELETE CASCADE,
  text TEXT,
  color VARCHAR(20) DEFAULT 'yellow',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_passage_highlights ON user_passage_highlights(user_passage_id);
```

### UserPassage Tags Table
```sql
CREATE TABLE user_passage_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_passage_id UUID NOT NULL REFERENCES user_passages(id) ON DELETE CASCADE,
  tag VARCHAR(100) NOT NULL,
  UNIQUE(user_passage_id, tag)
);

CREATE INDEX idx_user_passage_tags ON user_passage_tags(user_passage_id);
```

### UserPassage Topics Junction Table
```sql
CREATE TABLE user_passage_topics (
  user_passage_id UUID NOT NULL REFERENCES user_passages(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  PRIMARY KEY (user_passage_id, topic_id)
);

CREATE INDEX idx_user_passage_topics ON user_passage_topics(user_passage_id);
```

### UserTopic Table
```sql
CREATE TABLE user_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT false,
  is_shared BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, topic_id)
);

CREATE INDEX idx_user_topics_user ON user_topics(user_id);
CREATE INDEX idx_user_topics_topic ON user_topics(topic_id);
```

### Notification Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN ('passage_shared', 'topic_copied', 'passage_commented', 'topic_followed', 'system')),
  title VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  related_entity_id UUID,
  related_entity_type VARCHAR(50) CHECK (related_entity_type IN ('Passage', 'Topic', 'User', 'Comment')),
  sender_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  link VARCHAR(255)
);

CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read);
```

### Prisma Schema File

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                    String    @id @default(uuid())
  username              String    @unique @db.VarChar(50)
  email                 String    @unique @db.VarChar(255)
  password              String    @db.VarChar(255)
  name                  String?   @db.VarChar(100)
  bio                   String?
  profilePicture        String    @default("default-profile.png") @map("profile_picture") @db.VarChar(255)
  createdAt             DateTime  @default(now()) @map("created_at")
  updatedAt             DateTime  @updatedAt @map("updated_at")
  lastLogin             DateTime? @map("last_login")
  isActive              Boolean   @default(true) @map("is_active")
  sharePassages         Boolean   @default(true) @map("share_passages")
  shareTopics           Boolean   @default(true) @map("share_topics")
  shareProfile          Boolean   @default(true) @map("share_profile")
  emailNotifications    Boolean   @default(true) @map("email_notifications")
  passageSharedNotify   Boolean   @default(true) @map("passage_shared_notify")
  topicCopiedNotify     Boolean   @default(true) @map("topic_copied_notify")
  
  passages              Passage[]
  topics                Topic[]
  userPassages          UserPassage[]
  userTopics            UserTopic[]
  notifications         Notification[]
  topicShares           TopicShare[]
  
  @@map("users")
}

model Passage {
  id            String    @id @default(uuid())
  reference     String    @db.VarChar(255)
  text          String
  version       String    @default("ESV") @db.VarChar(10)
  language      String    @default("en") @db.VarChar(5)
  book          String    @db.VarChar(50)
  chapter       Int
  verseStart    Int       @map("verse_start")
  verseEnd      Int?      @map("verse_end")
  createdBy     String    @map("created_by")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  isPublic      Boolean   @default(true) @map("is_public")
  notes         String?
  
  user          User      @relation(fields: [createdBy], references: [id], onDelete: Cascade)
  highlights    PassageHighlight[]
  tags          PassageTag[]
  topics        TopicPassage[]
  userPassages  UserPassage[]
  
  @@index([reference])
  @@index([book, chapter, verseStart])
  @@map("passages")
}

model PassageHighlight {
  id          String    @id @default(uuid())
  passageId   String    @map("passage_id")
  text        String?
  color       String    @default("yellow") @db.VarChar(20)
  createdAt   DateTime  @default(now()) @map("created_at")
  
  passage     Passage   @relation(fields: [passageId], references: [id], onDelete: Cascade)
  
  @@map("passage_highlights")
}

model PassageTag {
  id          String    @id @default(uuid())
  passageId   String    @map("passage_id")
  tag         String    @db.VarChar(100)
  
  passage     Passage   @relation(fields: [passageId], references: [id], onDelete: Cascade)
  
  @@unique([passageId, tag])
  @@map("passage_tags")
}

model Topic {
  id              String    @id @default(uuid())
  name            String    @db.VarChar(100)
  description     String?
  createdBy       String    @map("created_by")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  isPublic        Boolean   @default(true) @map("is_public")
  parentTopicId   String?   @map("parent_topic_id")
  color           String    @default("#4285F4") @db.VarChar(7)
  icon            String    @default("tag") @db.VarChar(50)
  originalUserId  String?   @map("original_user_id")
  copiedFromUserId String?  @map("copied_from_user_id")
  attributionNotes String?  @map("attribution_notes")
  copiedAt        DateTime? @map("copied_at")
  
  user            User      @relation(fields: [createdBy], references: [id], onDelete: Cascade)
  parentTopic     Topic?    @relation("TopicHierarchy", fields: [parentTopicId], references: [id], onDelete: SetNull)
  childTopics     Topic[]   @relation("TopicHierarchy")
  passages        TopicPassage[]
  userTopics      UserTopic[]
  sharedWith      TopicShare[]
  
  @@index([name])
  @@index([createdBy])
  @@map("topics")
}

model TopicPassage {
  topicId     String    @map("topic_id")
  passageId   String    @map("passage_id")
  
  topic       Topic     @relation(fields: [topicId], references: [id], onDelete: Cascade)
  passage     Passage   @relation(fields: [passageId], references: [id], onDelete: Cascade)
  
  @@id([topicId, passageId])
  @@map("topic_passages")
}

model TopicShare {
  id          String    @id @default(uuid())
  topicId     String    @map("topic_id")
  userId      String    @map("user_id")
  permission  String    @default("view") @db.VarChar(10)
  addedAt     DateTime  @default(now()) @map("added_at")
  
  topic       Topic     @relation(fields: [topicId], references: [id], onDelete: Cascade)
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([topicId, userId])
  @@map("topic_shares")
}

model UserPassage {
  id          String    @id @default(uuid())
  userId      String    @map("user_id")
  passageId   String    @map("passage_id")
  savedAt     DateTime  @default(now()) @map("saved_at")
  notes       String?
  isFavorite  Boolean   @default(false) @map("is_favorite")
  privacy     String    @default("public") @db.VarChar(10)
  
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  passage     Passage   @relation(fields: [passageId], references: [id], onDelete: Cascade)
  highlights  UserPassageHighlight[]
  tags        UserPassageTag[]
  topics      UserPassageTopic[]
  
  @@unique([userId, passageId])
  @@map("user_passages")
}

model UserPassageHighlight {
  id              String    @id @default(uuid())
  userPassageId   String    @map("user_passage_id")
  text            String?
  color           String    @default("yellow") @db.VarChar(20)
  createdAt       DateTime  @default(now()) @map("created_at")
  
  userPassage     UserPassage @relation(fields: [userPassageId], references: [id], onDelete: Cascade)
  
  @@map("user_passage_highlights")
}

model UserPassageTag {
  id              String    @id @default(uuid())
  userPassageId   String    @map("user_passage_id")
  tag             String    @db.VarChar(100)
  
  userPassage     UserPassage @relation(fields: [userPassageId], references: [id], onDelete: Cascade)
  
  @@unique([userPassageId, tag])
  @@map("user_passage_tags")
}

model UserPassageTopic {
  userPassageId   String    @map("user_passage_id")
  topicId         String    @map("topic_id")
  
  userPassage     UserPassage @relation(fields: [userPassageId], references: [id], onDelete: Cascade)
  topic           Topic      @relation(fields: [topicId], references: [id], onDelete: Cascade)
  
  @@id([userPassageId, topicId])
  @@map("user_passage_topics")
}

model UserTopic {
  id          String    @id @default(uuid())
  userId      String    @map("user_id")
  topicId     String    @map("topic_id")
  isPublic    Boolean   @default(false) @map("is_public")
  isShared    Boolean   @default(false) @map("is_shared")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  topic       Topic     @relation(fields: [topicId], references: [id], onDelete: Cascade)
  
  @@unique([userId, topicId])
  @@map("user_topics")
}

model Notification {
  id                String    @id @default(uuid())
  userId            String    @map("user_id")
  type              String    @db.VarChar(50)
  title             String    @db.VarChar(100)
  message           String
  isRead            Boolean   @default(false) @map("is_read")
  relatedEntityId   String?   @map("related_entity_id")
  relatedEntityType String?   @map("related_entity_type")
  senderId          String?   @map("sender_id")
  createdAt         DateTime  @default(now()) @map("created_at")
  link              String?   @db.VarChar(255)
  
  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId, createdAt(sort: Desc)])
  @@map("notifications")
}
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server configuration
PORT=5000
NODE_ENV=development

# Database configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/personal_concordance

# JWT configuration
JWT_SECRET=your_secure_jwt_secret_here
JWT_EXPIRES_IN=30d

# File upload configuration
UPLOAD_LIMIT=10mb
MAX_FILE_SIZE=10485760

# Frontend configuration
CLIENT_URL=http://localhost:3000
```

### Database Connection Options

The `DATABASE_URL` follows the PostgreSQL connection string format:
```
postgresql://[user]:[password]@[host]:[port]/[database]?[options]
```

Example configurations:

**Local Development:**
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/personal_concordance
```

**Production with SSL:**
```
DATABASE_URL=postgresql://dbuser:secretpass@db.example.com:5432/personal_concordance?sslmode=require
```

**Connection Pooling (for serverless):**
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/personal_concordance?pgbouncer=true
```

### Supported Bible Versions

The application supports the following Bible versions:
- KJV, NKJV, NIV, ESV, NLT, NASB, AMP, CSB
- RSV, NRSV, MEV, WEB, ASV, YLT, DBY

### Supported Languages

The application supports the following languages:
- English (en), Spanish (es), French (fr)
- German (de), Portuguese (pt), Italian (it)
- Russian (ru), Chinese (zh), Japanese (ja), Korean (ko)

## Usage Examples

### Uploading Bible Text

1. Navigate to the Upload page
2. Choose upload method (file or text)
3. Select Bible version and language
4. Upload file or paste text
5. Click "Upload and Parse"
6. View results and navigate to dashboard

### Searching Passages

1. Go to the Search page
2. Select "Passages" tab
3. Enter search query (e.g., "faith")
4. Apply filters if needed (book, version, etc.)
5. Browse search results
6. Click on a passage to view details

### Creating Topics

1. View a passage you want to organize
2. Go to the "Topics" tab
3. Click "Create New Topic"
4. Enter topic name and description
5. Select privacy settings
6. Save the topic

### Sharing Content

1. Find a topic you want to share
2. Click the "Share" button
3. Select users to share with
4. Choose permission level (view/edit)
5. Confirm sharing

### Copying Taxonomies

1. View another user's profile
2. Browse their public topics
3. Click "Copy to My Topics"
4. Choose whether to copy associated passages
5. Confirm copy operation

## Future Enhancements

### Planned Features
- **Notifications System**: Real-time notifications for shares and mentions
- **Export Functionality**: Export concordance data in various formats
- **Social Features**: Following users, comments, and discussions
- **Advanced Analytics**: Usage statistics and insights
- **Mobile Apps**: Native iOS and Android applications
- **Offline Mode**: Full offline functionality with sync

### Technical Improvements
- **Performance Optimization**: Caching and query optimization
- **Accessibility**: Full WCAG compliance
- **Internationalization**: Multi-language UI support
- **Testing**: Comprehensive test coverage
- **CI/CD Pipeline**: Automated deployment workflow
- **Monitoring**: Application performance monitoring

## Support and Resources

### Troubleshooting

**Common Issues:**
- **PostgreSQL connection failed**: Ensure PostgreSQL is running and DATABASE_URL is correct
- **Authentication errors**: Check JWT secret and token expiration
- **File upload failures**: Verify upload directory permissions
- **CORS issues**: Check client URL in environment variables
- **Migration errors**: Run `npx prisma migrate reset` to reset the database
- **Prisma client issues**: Run `npx prisma generate` to regenerate the client

### Development Tips

- Use `npm run dev` for simultaneous server and client development
- Use Prisma Studio to view and edit data: `npx prisma studio`
- Use Postman or Insomnia for API testing
- Check browser console and server logs for errors
- Run `npx prisma db push` for quick schema prototyping
- Use `npx prisma migrate dev --name description` for creating migrations

### Contributing

Contributions are welcome! Please follow these guidelines:
- Fork the repository
- Create a feature branch
- Write tests for new features
- Submit a pull request
- Follow the existing code style

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Contact

For questions or support, please contact:
- **Email**: support@personalconcordance.com
- **GitHub Issues**: https://github.com/your-repo/personal-concordance/issues
- **Documentation**: https://github.com/your-repo/personal-concordance/wiki