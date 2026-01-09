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
- **Database**: MongoDB with Mongoose ODM

### Database (MongoDB)
- **Document Storage**: Flexible schema for complex relationships
- **Indexing**: Optimized for search performance
- **Relationships**: Reference-based document relationships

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
- **Database**: MongoDB 6+
- **ODM**: Mongoose 8+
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
- MongoDB 6+ installed and running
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

3. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   # Server configuration
   PORT=5000
   NODE_ENV=development
   
   # Database configuration
   MONGODB_URI=mongodb://localhost:27017/personal_concordance
   
   # JWT configuration
   JWT_SECRET=your_secure_jwt_secret_here
   JWT_EXPIRES_IN=30d
   
   # File upload configuration
   UPLOAD_LIMIT=10mb
   MAX_FILE_SIZE=10485760
   
   # Frontend configuration
   CLIENT_URL=http://localhost:3000
   ```

4. **Create uploads directory**:
   ```bash
   mkdir uploads
   ```

5. **Start the development servers**:
   ```bash
   # Start both server and client
   npm run dev
   ```

6. **Access the application**:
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

### User Model
```javascript
{
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  name: { type: String },
  bio: { type: String },
  profilePicture: { type: String, default: 'default-profile.png' },
  privacySettings: {
    sharePassages: { type: Boolean, default: true },
    shareTopics: { type: Boolean, default: true },
    shareProfile: { type: Boolean, default: true }
  },
  notificationSettings: {
    emailNotifications: { type: Boolean, default: true },
    passageShared: { type: Boolean, default: true },
    topicCopied: { type: Boolean, default: true }
  }
}
```

### Passage Model
```javascript
{
  reference: { type: String, required: true },
  text: { type: String, required: true },
  version: { type: String, required: true, default: 'ESV' },
  language: { type: String, required: true, default: 'en' },
  book: { type: String, required: true },
  chapter: { type: Number, required: true },
  verseStart: { type: Number, required: true },
  verseEnd: { type: Number },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPublic: { type: Boolean, default: true },
  notes: { type: String },
  highlights: [{
    text: String,
    color: { type: String, default: 'yellow' },
    createdAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  attribution: {
    originalUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    copiedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    attributionNotes: String
  }
}
```

### Topic Model
```javascript
{
  name: { type: String, required: true },
  description: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPublic: { type: Boolean, default: true },
  parentTopic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  color: { type: String, default: '#4285F4' },
  icon: { type: String, default: 'tag' },
  passages: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Passage' }],
  sharedWith: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    permission: { type: String, enum: ['view', 'edit'], default: 'view' },
    addedAt: { type: Date, default: Date.now }
  }],
  attribution: {
    originalUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    copiedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    attributionNotes: String,
    copiedAt: Date
  }
}
```

### UserPassage Model
```javascript
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  passage: { type: mongoose.Schema.Types.ObjectId, ref: 'Passage', required: true },
  topics: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
  savedAt: { type: Date, default: Date.now },
  notes: { type: String },
  isFavorite: { type: Boolean, default: false },
  highlights: [{
    text: String,
    color: { type: String, default: 'yellow' },
    createdAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  privacy: { type: String, enum: ['public', 'private', 'friends'], default: 'public' }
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
MONGODB_URI=mongodb://localhost:27017/personal_concordance

# JWT configuration
JWT_SECRET=your_secure_jwt_secret_here
JWT_EXPIRES_IN=30d

# File upload configuration
UPLOAD_LIMIT=10mb
MAX_FILE_SIZE=10485760

# Frontend configuration
CLIENT_URL=http://localhost:3000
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
- **MongoDB connection failed**: Ensure MongoDB is running and URI is correct
- **Authentication errors**: Check JWT secret and token expiration
- **File upload failures**: Verify upload directory permissions
- **CORS issues**: Check client URL in environment variables

### Development Tips

- Use `npm run dev` for simultaneous server and client development
- Enable MongoDB debugging with `DEBUG=mongoose*`
- Use Postman or Insomnia for API testing
- Check browser console and server logs for errors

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