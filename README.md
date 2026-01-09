# Personal Concordance Web Application

A comprehensive web-based application for creating and managing personal concordances of Bible passages with advanced sharing and collaboration features.

## Table of Contents

- [Features](#features)
- [Technical Stack](#technical-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)
- [Additional Documentation](#additional-documentation)

## Features

### Core Functionality

#### 1. User Authentication System
- **Secure Registration & Login**: JWT-based authentication with password hashing
- **Role-Based Access**: User and admin roles with different permissions
- **Protected Routes**: Middleware for route protection
- **Token Management**: Refresh token support and secure storage

#### 2. Bible Text Management
- **Text Upload**: Upload Bible texts in various formats
- **Multiple Versions**: Support for different Bible versions (ESV, NIV, KJV, etc.)
- **Multi-Language**: Support for multiple languages
- **Text Parsing**: Advanced parsing with reference extraction
- **Text Storage**: Efficient storage and retrieval

#### 3. Search Functionality
- **Advanced Search**: Search for words, phrases, or references
- **Version-Specific Search**: Search within specific Bible versions
- **Contextual Results**: Results with surrounding context
- **Highlighting**: Search term highlighting in results
- **Pagination**: Paginated search results

#### 4. Passage Management
- **Passage Viewing**: Full text display with formatting
- **Topic Associations**: Associate passages with multiple topics
- **User-Specific Organization**: Personal passage collections
- **Favorite Passages**: Mark passages as favorites
- **Passage Notes**: Add personal notes to passages

#### 5. Topic Management System
- **Topic Creation**: Create custom topics/categories
- **Topic Editing**: Edit topic names and descriptions
- **Topic Organization**: Hierarchical topic structure
- **Topic Sharing**: Share topics with other users
- **Topic Privacy**: Control topic visibility

#### 6. User Taxonomy & Sharing
- **View Other Users' Topics**: Browse shared topics from other users
- **Copy Topics**: Copy topics from other users to your concordance
- **Attribute Passages**: Save passages with attribution to original users
- **Privacy Controls**: Global and per-topic sharing settings
- **Taxonomy Exploration**: Explore how other users organize their concordances

#### 7. Export Functionality
- **Full Concordance Export**: Export all your data
- **Topic-Specific Export**: Export individual topics
- **Shared Topic Export**: Export topics from other users
- **JSON Format**: Structured data for offline use
- **Metadata Preservation**: Maintain all notes, highlights, and associations

#### 8. Accessibility Features
- **Screen Reader Support**: ARIA attributes throughout
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus handling
- **Semantic HTML**: Accessible markup structure
- **Form Accessibility**: Proper labeling and validation

#### 9. Responsive Design
- **Mobile-Friendly**: Works on all device sizes
- **Adaptive Layouts**: Optimized for different screen sizes
- **Touch Support**: Touch-friendly interface elements
- **Performance Optimized**: Fast loading on mobile networks

#### 10. Notifications System
- **Activity Notifications**: Notifications for shared content
- **System Messages**: Important system updates
- **Real-time Updates**: WebSocket-based real-time notifications
- **Notification Preferences**: Customizable notification settings

### Advanced Features

#### User Profiles & Dashboard
- **Profile Management**: Edit user information
- **Dashboard Overview**: Summary of your concordance
- **Activity Tracking**: Recent activity and statistics
- **Personalization**: Customize your experience

#### Multi-Language Support
- **Interface Localization**: Multiple UI languages
- **Bible Language Support**: Search and display in different languages
- **Language Preferences**: User-specific language settings

#### Data Import/Export
- **Backup & Restore**: Complete data backup functionality
- **Migration Tools**: Import from other concordance systems
- **Standard Formats**: Support for common data formats

## Technical Stack

### Backend
- **Node.js**: JavaScript runtime
- **Express**: Web framework
- **MongoDB**: Database with Mongoose ODM
- **JWT**: Authentication tokens
- **bcrypt**: Password hashing
- **Multer**: File upload handling
- **CORS**: Cross-origin resource sharing

### Frontend
- **React**: UI library with TypeScript
- **React Router**: Client-side routing
- **Context API**: State management
- **Axios**: HTTP client
- **FileSaver.js**: File download utility
- **CSS Modules**: Scoped styling

### Testing
- **Jest**: Testing framework
- **Supertest**: HTTP assertions
- **Jest Coverage**: Test coverage reporting

### DevOps
- **Nodemon**: Development server restart
- **Concurrently**: Parallel task running
- **ESLint**: Code linting
- **Prettier**: Code formatting

## Installation

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (v6+ recommended)
- npm or yarn

### Setup

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/personal-concordance.git
cd personal-concordance
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
Create a `.env` file in the root directory with the following content:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/personal_concordance

# Authentication
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# File Uploads
UPLOAD_LIMIT=10mb
UPLOAD_DEST=uploads/

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5000
```

4. **Install client dependencies:**
```bash
cd client
npm install
cd ..
```

## Configuration

### Database Setup
1. Ensure MongoDB is running locally or update the `MONGODB_URI` in `.env`
2. The application will automatically create collections on first run

### Development vs Production
- Development: Uses `NODE_ENV=development` with hot reloading
- Production: Uses `NODE_ENV=production` with optimized builds

### Custom Configuration
Edit `server/config/config.js` for advanced configuration options:
- Database connection pooling
- Rate limiting
- Security headers
- Logging configuration

## Usage

### Development

Start the development server with hot reloading:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Production

Build and start the production server:
```bash
npm run build
npm start
```

The application will be available on the port specified in your `.env` file.

### Running Tests

Run the test suite:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

Run tests in watch mode:
```bash
npm run test:watch
```

## API Documentation

### Authentication Routes

#### POST `/api/auth/register`
Register a new user

**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "role": "user|admin"
}
```

**Response:**
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "role": "string",
  "token": "string"
}
```

#### POST `/api/auth/login`
Login existing user

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "role": "string",
  "token": "string"
}
```

### User Routes

#### GET `/api/users/:userId`
Get user profile

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "role": "string",
  "createdAt": "date",
  "updatedAt": "date"
}
```

### Passage Routes

#### POST `/api/passages`
Upload Bible text

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
{
  "file": <file>,
  "version": "string",
  "language": "string"
}
```

#### GET `/api/passages/search`
Search Bible text

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
```
?q=search term
&version=ESV
&language=en
&limit=10
&offset=0
```

### User Topics Routes

#### GET `/api/users/:userId/topics`
Get all topics for a user

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "string",
    "userId": "string",
    "topicId": "string",
    "isShared": "boolean",
    "isPublic": "boolean",
    "createdAt": "date",
    "updatedAt": "date",
    "topic": {
      "id": "string",
      "name": "string",
      "description": "string"
    }
  }
]
```

#### POST `/api/users/:userId/topics`
Create a new topic

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "string",
  "description": "string",
  "isShared": "boolean",
  "isPublic": "boolean"
}
```

#### GET `/api/users/:userId/topics/:topicId`
Get specific topic details

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topicId": "string",
  "isShared": "boolean",
  "isPublic": "boolean",
  "createdAt": "date",
  "updatedAt": "date",
  "topic": {
    "id": "string",
    "name": "string",
    "description": "string"
  },
  "userPassages": [
    {
      "id": "string",
      "userId": "string",
      "passageId": "string",
      "topicId": "string",
      "notes": "string",
      "highlightColor": "string",
      "isFavorite": "boolean",
      "createdAt": "date",
      "updatedAt": "date",
      "passage": {
        "id": "string",
        "reference": "string",
        "text": "string",
        "version": "string",
        "language": "string"
      }
    }
  ]
}
```

#### PATCH `/api/users/:userId/topics/:topicId/sharing`
Update sharing status

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "isShared": "boolean",
  "isPublic": "boolean"
}
```

#### POST `/api/users/:userId/topics/:topicId/copy`
Copy topic from another user

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "copyPassages": "boolean"
}
```

### Export Routes

#### GET `/api/export/users/:userId/export`
Export user data

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": "boolean",
  "data": {
    "userId": "string",
    "timestamp": "date",
    "passages": [
      {
        "passageId": "string",
        "reference": "string",
        "text": "string",
        "version": "string",
        "language": "string",
        "topicId": "string",
        "topicName": "string",
        "notes": "string",
        "highlightColor": "string",
        "isFavorite": "boolean",
        "createdAt": "date",
        "updatedAt": "date"
      }
    ],
    "topics": [
      {
        "topicId": "string",
        "name": "string",
        "description": "string",
        "isShared": "boolean",
        "isPublic": "boolean",
        "createdAt": "date",
        "updatedAt": "date"
      }
    ]
  },
  "message": "string"
}
```

## Testing

### Test Structure

The application includes comprehensive tests for:
- Authentication functionality
- User management
- Topic management
- Passage management
- Export functionality
- API endpoints
- Error handling

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage

The test suite covers:
- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **Authentication Tests**: JWT and middleware testing
- **Error Handling**: Error case testing
- **Edge Cases**: Boundary condition testing

### Writing Tests

Tests are located in the `server/test/` directory and follow the naming convention `*.test.js`. Use Jest and Supertest for API testing.

## Deployment

### Production Build

```bash
# Build frontend
npm run build

# Start production server
npm start
```

### Docker Deployment

A `Dockerfile` is provided for containerized deployment:

```bash
docker build -t personal-concordance .
docker run -p 5000:5000 -d personal-concordance
```

### Environment Variables

Ensure all required environment variables are set in production:
- `NODE_ENV=production`
- `MONGODB_URI` with production database connection
- Secure `JWT_SECRET`
- Appropriate `ALLOWED_ORIGINS` for CORS

### Scaling

For production scaling:
- Use a process manager like PM2
- Set up load balancing
- Implement caching
- Configure proper logging and monitoring

## Project Structure

```
personal-concordance/
├── client/                  # Frontend React application
│   ├── public/              # Static assets
│   ├── src/                 # React source code
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── context/         # React context
│   │   ├── styles/          # CSS styles
│   │   ├── App.tsx          # Main App component
│   │   └── index.tsx        # Entry point
│   └── package.json         # Frontend dependencies
│
├── server/                  # Backend Node.js application
│   ├── config/              # Configuration files
│   ├── controllers/         # Route controllers
│   ├── middleware/          # Express middleware
│   ├── models/              # Database models
│   ├── routes/              # API routes
│   ├── services/            # Business logic services
│   ├── test/                # Test files
│   ├── utils/               # Utility functions
│   ├── server.js            # Server entry point
│   └── package.json         # Backend dependencies
│
├── .env                     # Environment variables
├── package.json             # Root package.json
├── README.md                # Project documentation
├── jest.config.js           # Jest configuration
└── Dockerfile               # Docker configuration
```

## Contributing

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a pull request

### Code Standards

- Follow existing code style
- Write comprehensive tests
- Document new features
- Use meaningful commit messages
- Keep functions small and focused

### Pull Request Guidelines

- Include a clear description of changes
- Reference any related issues
- Include screenshots for UI changes
- Ensure all tests pass
- Update documentation as needed

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Additional Documentation

For more detailed information, please refer to our comprehensive documentation:

- **[API Documentation](API_DOCUMENTATION.md)**: Complete API reference with examples
- **[Development Guide](DEVELOPMENT_GUIDE.md)**: Guide for developers and contributors
- **[Bible Text Management](BIBLE_TEXT_MANAGEMENT.md)**: Bible text input, formats, and version management
- **[Testing Guide](TESTING_GUIDE.md)**: Comprehensive testing documentation (coming soon)
- **[Deployment Guide](DEPLOYMENT_GUIDE.md)**: Production deployment instructions (coming soon)

## Support

For questions, issues, or feature requests:
- Open an issue on GitHub
- Check the documentation
- Review existing discussions
- Consult the API documentation

## Roadmap

Future enhancements planned:
- Mobile app versions (iOS/Android)
- Advanced search filters and operators
- Social features (comments, discussions)
- Study group functionality
- Integration with popular Bible study tools
- Machine learning for passage recommendations
- Enhanced collaboration features
- Offline-first capabilities

## Acknowledgements

- Built with modern web technologies (React, Node.js, MongoDB)
- Inspired by traditional concordance tools
- Designed for Bible study and research
- Community-driven development
- Open source contributions welcome

## Contact

For more information, please contact the project maintainers:
- **Email**: support@personal-concordance.com
- **GitHub**: github.com/personal-concordance
- **Website**: personal-concordance.com
- **Discord**: discord.gg/personal-concordance

## Contributing

We welcome contributions! Please see our [Development Guide](DEVELOPMENT_GUIDE.md) for contribution guidelines and development practices.

## Changelog

### v1.0.0 (Current Release)
- Complete feature implementation
- Comprehensive documentation
- Full test coverage
- Production-ready deployment

### v1.1.0 (Planned)
- Mobile applications
- Enhanced search capabilities
- Social features
- Performance optimizations