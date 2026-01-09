# Personal Concordance API Documentation

Comprehensive API documentation for the Personal Concordance web application.

## Base URL

```
https://api.personal-concordance.com/v1
```

For local development:
```
http://localhost:5000/api
```

## Authentication

All API endpoints require authentication unless otherwise noted. Use JWT tokens in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Obtaining a Token

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

### Token Refresh

```bash
POST /api/auth/refresh
Authorization: Bearer <expired_token>
```

## Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "string",
    "message": "string",
    "details": "object",
    "timestamp": "ISO8601"
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `AUTH_001` | 401 | Invalid credentials |
| `AUTH_002` | 401 | Expired token |
| `AUTH_003` | 403 | Insufficient permissions |
| `VAL_001` | 400 | Validation error |
| `VAL_002` | 400 | Missing required field |
| `DB_001` | 500 | Database error |
| `NOT_FOUND` | 404 | Resource not found |
| `RATE_LIMIT` | 429 | Too many requests |

## Rate Limiting

- 100 requests per minute per IP address
- 1000 requests per hour per authenticated user
- Rate limit headers:
  - `X-RateLimit-Limit`: Total allowed requests
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when limit resets (UTC timestamp)

## Endpoints

### Authentication Endpoints

#### Register User

```bash
POST /api/auth/register
```

**Request:**
```json
{
  "username": "string (3-30 chars)",
  "email": "valid email",
  "password": "string (8+ chars)",
  "role": "user|admin (default: user)"
}
```

**Response:**
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "role": "string",
  "token": "string",
  "refreshToken": "string"
}
```

#### Login User

```bash
POST /api/auth/login
```

**Request:**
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
  "token": "string",
  "refreshToken": "string"
}
```

#### Refresh Token

```bash
POST /api/auth/refresh
```

**Request:**
```json
{
  "refreshToken": "string"
}
```

**Response:**
```json
{
  "token": "string",
  "refreshToken": "string",
  "expiresIn": "number (seconds)"
}
```

#### Logout User

```bash
POST /api/auth/logout
```

**Request:**
```json
{
  "refreshToken": "string"
}
```

**Response:**
```json
{
  "success": true
}
```

### User Endpoints

#### Get Current User

```bash
GET /api/users/me
```

**Response:**
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "role": "string",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "preferences": {
    "language": "string",
    "defaultBibleVersion": "string",
    "theme": "light|dark|system"
  }
}
```

#### Get User Profile

```bash
GET /api/users/:userId
```

**Response:**
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "role": "string",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "bio": "string",
  "profilePicture": "string (URL)",
  "publicTopicsCount": "number",
  "sharedPassagesCount": "number"
}
```

#### Update User Profile

```bash
PUT /api/users/:userId
```

**Request:**
```json
{
  "username": "string",
  "email": "string",
  "bio": "string",
  "profilePicture": "file (multipart/form-data)",
  "preferences": {
    "language": "string",
    "defaultBibleVersion": "string",
    "theme": "light|dark|system"
  }
}
```

**Response:**
```json
{
  "id": "string",
  "username": "string",
  "email": "string",
  "updatedAt": "ISO8601",
  "bio": "string",
  "profilePicture": "string (URL)",
  "preferences": {
    "language": "string",
    "defaultBibleVersion": "string",
    "theme": "light|dark|system"
  }
}
```

#### Get User Statistics

```bash
GET /api/users/:userId/stats
```

**Response:**
```json
{
  "totalPassages": "number",
  "totalTopics": "number",
  "publicTopics": "number",
  "sharedTopics": "number",
  "favoritePassages": "number",
  "recentActivity": [
    {
      "type": "string",
      "itemId": "string",
      "timestamp": "ISO8601",
      "metadata": "object"
    }
  ]
}
```

### Passage Endpoints

#### Upload Bible Text

```bash
POST /api/passages/upload
Content-Type: multipart/form-data
```

**Request:**
```
Form data with fields:
- file: Bible text file
- version: string (e.g., "ESV", "NIV")
- language: string (e.g., "en", "es")
- description: string (optional)
```

**Response:**
```json
{
  "success": true,
  "passagesCreated": "number",
  "version": "string",
  "language": "string",
  "processingTime": "number (ms)"
}
```

#### Search Passages

```bash
GET /api/passages/search
```

**Query Parameters:**
- `q`: Search query (required)
- `version`: Bible version (optional)
- `language`: Language code (optional)
- `limit`: Results per page (default: 20)
- `offset`: Pagination offset (default: 0)
- `exact`: Exact match (true/false, default: false)
- `caseSensitive`: Case sensitive search (true/false, default: false)

**Response:**
```json
{
  "results": [
    {
      "id": "string",
      "reference": "string",
      "text": "string",
      "version": "string",
      "language": "string",
      "context": "string",
      "score": "number"
    }
  ],
  "total": "number",
  "limit": "number",
  "offset": "number",
  "query": "string",
  "processingTime": "number (ms)"
}
```

#### Get Passage Details

```bash
GET /api/passages/:passageId
```

**Response:**
```json
{
  "id": "string",
  "reference": "string",
  "text": "string",
  "version": "string",
  "language": "string",
  "book": "string",
  "chapter": "number",
  "verse": "number",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "relatedPassages": [
    {
      "id": "string",
      "reference": "string",
      "similarity": "number"
    }
  ]
}
```

#### Get Passages by Reference

```bash
GET /api/passages/reference/:reference
```

**Response:**
```json
{
  "reference": "string",
  "passages": [
    {
      "id": "string",
      "reference": "string",
      "text": "string",
      "version": "string",
      "language": "string"
    }
  ]
}
```

### User Passage Endpoints

#### Save Passage to User Collection

```bash
POST /api/users/:userId/passages
```

**Request:**
```json
{
  "passageId": "string",
  "topicId": "string (optional)",
  "notes": "string (optional)",
  "highlightColor": "string (hex color, optional)",
  "isFavorite": "boolean (default: false)",
  "tags": ["string"]
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "passageId": "string",
  "topicId": "string",
  "notes": "string",
  "highlightColor": "string",
  "isFavorite": "boolean",
  "tags": ["string"],
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "passage": {
    "id": "string",
    "reference": "string",
    "text": "string",
    "version": "string",
    "language": "string"
  }
}
```

#### Get User Passages

```bash
GET /api/users/:userId/passages
```

**Query Parameters:**
- `topicId`: Filter by topic ID
- `favorite`: Filter favorites (true/false)
- `limit`: Results per page (default: 20)
- `offset`: Pagination offset (default: 0)
- `sort`: Sort field (createdAt, updatedAt, reference)
- `order`: Sort order (asc, desc)

**Response:**
```json
{
  "passages": [
    {
      "id": "string",
      "userId": "string",
      "passageId": "string",
      "topicId": "string",
      "notes": "string",
      "highlightColor": "string",
      "isFavorite": "boolean",
      "tags": ["string"],
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601",
      "passage": {
        "id": "string",
        "reference": "string",
        "text": "string",
        "version": "string",
        "language": "string"
      },
      "topic": {
        "id": "string",
        "name": "string",
        "description": "string"
      }
    }
  ],
  "total": "number",
  "limit": "number",
  "offset": "number"
}
```

#### Update User Passage

```bash
PUT /api/users/:userId/passages/:passageId
```

**Request:**
```json
{
  "topicId": "string (optional)",
  "notes": "string (optional)",
  "highlightColor": "string (hex color, optional)",
  "isFavorite": "boolean (optional)",
  "tags": ["string"]
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "passageId": "string",
  "topicId": "string",
  "notes": "string",
  "highlightColor": "string",
  "isFavorite": "boolean",
  "tags": ["string"],
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

#### Delete User Passage

```bash
DELETE /api/users/:userId/passages/:passageId
```

**Response:**
```json
{
  "success": true,
  "deletedId": "string"
}
```

### Topic Endpoints

#### Create Topic

```bash
POST /api/topics
```

**Request:**
```json
{
  "name": "string",
  "description": "string (optional)",
  "parentTopicId": "string (optional)",
  "color": "string (hex color, optional)"
}
```

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "parentTopicId": "string",
  "color": "string",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "creatorId": "string"
}
```

#### Get Topic Details

```bash
GET /api/topics/:topicId
```

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "parentTopicId": "string",
  "color": "string",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "creatorId": "string",
  "passageCount": "number",
  "userCount": "number",
  "subtopics": [
    {
      "id": "string",
      "name": "string"
    }
  ]
}
```

#### Update Topic

```bash
PUT /api/topics/:topicId
```

**Request:**
```json
{
  "name": "string (optional)",
  "description": "string (optional)",
  "parentTopicId": "string (optional)",
  "color": "string (hex color, optional)"
}
```

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "parentTopicId": "string",
  "color": "string",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

#### Delete Topic

```bash
DELETE /api/topics/:topicId
```

**Response:**
```json
{
  "success": true,
  "deletedId": "string"
}
```

#### Get Topic Hierarchy

```bash
GET /api/topics/:topicId/hierarchy
```

**Response:**
```json
{
  "topic": {
    "id": "string",
    "name": "string",
    "description": "string"
  },
  "path": [
    {
      "id": "string",
      "name": "string"
    }
  ],
  "children": [
    {
      "id": "string",
      "name": "string",
      "children": [...]
    }
  ]
}
```

### User Topic Endpoints

#### Get User Topics

```bash
GET /api/users/:userId/topics
```

**Query Parameters:**
- `shared`: Filter by sharing status (true/false/all)
- `public`: Filter by public status (true/false)
- `limit`: Results per page (default: 20)
- `offset`: Pagination offset (default: 0)

**Response:**
```json
{
  "topics": [
    {
      "id": "string",
      "userId": "string",
      "topicId": "string",
      "isShared": "boolean",
      "isPublic": "boolean",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601",
      "topic": {
        "id": "string",
        "name": "string",
        "description": "string",
        "color": "string"
      },
      "passageCount": "number",
      "sharedByCount": "number"
    }
  ],
  "total": "number",
  "limit": "number",
  "offset": "number"
}
```

#### Create User Topic

```bash
POST /api/users/:userId/topics
```

**Request:**
```json
{
  "topicId": "string (optional)",
  "name": "string (required if no topicId)",
  "description": "string (optional)",
  "isShared": "boolean (default: false)",
  "isPublic": "boolean (default: false)",
  "color": "string (hex color, optional)"
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topicId": "string",
  "isShared": "boolean",
  "isPublic": "boolean",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "topic": {
    "id": "string",
    "name": "string",
    "description": "string",
    "color": "string"
  }
}
```

#### Get User Topic Details

```bash
GET /api/users/:userId/topics/:topicId
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topicId": "string",
  "isShared": "boolean",
  "isPublic": "boolean",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "topic": {
    "id": "string",
    "name": "string",
    "description": "string",
    "color": "string",
    "creatorId": "string"
  },
  "passages": [
    {
      "id": "string",
      "userId": "string",
      "passageId": "string",
      "topicId": "string",
      "notes": "string",
      "highlightColor": "string",
      "isFavorite": "boolean",
      "tags": ["string"],
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601",
      "passage": {
        "id": "string",
        "reference": "string",
        "text": "string",
        "version": "string",
        "language": "string"
      }
    }
  ],
  "sharedBy": [
    {
      "userId": "string",
      "username": "string",
      "passageCount": "number"
    }
  ]
}
```

#### Update User Topic Sharing

```bash
PATCH /api/users/:userId/topics/:topicId/sharing
```

**Request:**
```json
{
  "isShared": "boolean",
  "isPublic": "boolean"
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topicId": "string",
  "isShared": "boolean",
  "isPublic": "boolean",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

#### Delete User Topic

```bash
DELETE /api/users/:userId/topics/:topicId
```

**Response:**
```json
{
  "success": true,
  "deletedId": "string"
}
```

#### Copy User Topic

```bash
POST /api/users/:userId/topics/:topicId/copy
```

**Request:**
```json
{
  "copyPassages": "boolean (default: false)",
  "newName": "string (optional)",
  "newDescription": "string (optional)"
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "topicId": "string",
  "isShared": "boolean",
  "isPublic": "boolean",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601",
  "topic": {
    "id": "string",
    "name": "string",
    "description": "string",
    "color": "string"
  },
  "passagesCopied": "number"
}
```

#### Get Shared Topics

```bash
GET /api/users/:userId/shared-topics
```

**Query Parameters:**
- `userId`: Filter by specific user
- `limit`: Results per page (default: 20)
- `offset`: Pagination offset (default: 0)

**Response:**
```json
{
  "topics": [
    {
      "id": "string",
      "userId": "string",
      "topicId": "string",
      "isShared": "boolean",
      "isPublic": "boolean",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601",
      "topic": {
        "id": "string",
        "name": "string",
        "description": "string",
        "color": "string"
      },
      "user": {
        "id": "string",
        "username": "string",
        "profilePicture": "string (URL)"
      },
      "passageCount": "number"
    }
  ],
  "total": "number",
  "limit": "number",
  "offset": "number"
}
```

### Export Endpoints

#### Export User Data

```bash
GET /api/export/users/:userId/export
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "timestamp": "ISO8601",
    "user": {
      "id": "string",
      "username": "string",
      "email": "string",
      "preferences": "object"
    },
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
        "tags": ["string"],
        "createdAt": "ISO8601",
        "updatedAt": "ISO8601"
      }
    ],
    "topics": [
      {
        "topicId": "string",
        "name": "string",
        "description": "string",
        "isShared": "boolean",
        "isPublic": "boolean",
        "color": "string",
        "createdAt": "ISO8601",
        "updatedAt": "ISO8601"
      }
    ]
  },
  "message": "User data exported successfully"
}
```

#### Export Topic Data

```bash
GET /api/export/users/:userId/topics/:topicId/export
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "topicId": "string",
    "topicName": "string",
    "topicDescription": "string",
    "timestamp": "ISO8601",
    "passages": [
      {
        "passageId": "string",
        "reference": "string",
        "text": "string",
        "version": "string",
        "language": "string",
        "notes": "string",
        "highlightColor": "string",
        "isFavorite": "boolean",
        "tags": ["string"],
        "createdAt": "ISO8601",
        "updatedAt": "ISO8601"
      }
    ],
    "topicInfo": {
      "isShared": "boolean",
      "isPublic": "boolean",
      "color": "string",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  },
  "message": "Topic data exported successfully"
}
```

#### Export Shared Topic Data

```bash
GET /api/export/users/:userId/shared-topics/:topicId/export
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "string",
    "topicId": "string",
    "topicName": "string",
    "topicDescription": "string",
    "sharedBy": {
      "userId": "string",
      "username": "string",
      "email": "string",
      "profilePicture": "string (URL)"
    },
    "timestamp": "ISO8601",
    "passages": [
      {
        "passageId": "string",
        "reference": "string",
        "text": "string",
        "version": "string",
        "language": "string",
        "notes": "string",
        "highlightColor": "string",
        "isFavorite": "boolean",
        "tags": ["string"],
        "createdAt": "ISO8601",
        "updatedAt": "ISO8601",
        "savedBy": {
          "userId": "string",
          "username": "string",
          "profilePicture": "string (URL)"
        }
      }
    ],
    "topicInfo": {
      "isShared": "boolean",
      "isPublic": "boolean",
      "color": "string",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  },
  "message": "Shared topic data exported successfully"
}
```

### Notification Endpoints

#### Get User Notifications

```bash
GET /api/notifications
```

**Query Parameters:**
- `limit`: Results per page (default: 20)
- `offset`: Pagination offset (default: 0)
- `read`: Filter by read status (true/false/all)

**Response:**
```json
{
  "notifications": [
    {
      "id": "string",
      "userId": "string",
      "type": "string (topic_shared|passage_saved|comment|system)",
      "title": "string",
      "message": "string",
      "metadata": "object",
      "isRead": "boolean",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  ],
  "total": "number",
  "limit": "number",
  "offset": "number",
  "unreadCount": "number"
}
```

#### Mark Notification as Read

```bash
PATCH /api/notifications/:notificationId/read
```

**Response:**
```json
{
  "success": true,
  "notification": {
    "id": "string",
    "isRead": true
  }
}
```

#### Mark All Notifications as Read

```bash
PATCH /api/notifications/read-all
```

**Response:**
```json
{
  "success": true,
  "markedCount": "number"
}
```

#### Delete Notification

```bash
DELETE /api/notifications/:notificationId
```

**Response:**
```json
{
  "success": true,
  "deletedId": "string"
}
```

## WebSocket API

### Real-time Notifications

```
wss://api.personal-concordance.com/ws/notifications
```

**Events:**
- `notification`: New notification received
- `read`: Notification marked as read
- `delete`: Notification deleted

**Message Format:**
```json
{
  "event": "string",
  "data": "object"
}
```

## Best Practices

### Authentication
- Always include Authorization header with valid JWT
- Handle token expiration gracefully
- Refresh tokens before they expire
- Store tokens securely

### Error Handling
- Check error codes and handle appropriately
- Implement retry logic for rate limits
- Provide user-friendly error messages
- Log errors for debugging

### Performance
- Use pagination for large datasets
- Cache frequently accessed data
- Implement client-side caching
- Use efficient query parameters

### Security
- Never expose API keys or tokens
- Use HTTPS for all requests
- Validate all user input
- Implement proper CORS configuration

## Changelog

### v1.0.0 (Current)
- Initial release with full feature set
- Complete API documentation
- Comprehensive testing suite

### v1.1.0 (Planned)
- WebSocket API enhancements
- Additional export formats
- Advanced search operators

## Support

For API-related questions or issues:
- Check the documentation
- Review example requests
- Contact support team
- Open GitHub issue

## Examples

### Complete Workflow Example

1. **Login and get token:**
```bash
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

2. **Search for passages:**
```bash
GET /api/passages/search?q=love&version=ESV
```

3. **Create a topic:**
```bash
POST /api/users/me/topics
{
  "name": "God's Love",
  "description": "Passages about God's love",
  "isShared": true
}
```

4. **Save a passage to the topic:**
```bash
POST /api/users/me/passages
{
  "passageId": "passage_id_from_search",
  "topicId": "topic_id_from_create",
  "notes": "This is a key verse",
  "highlightColor": "#ffff00",
  "isFavorite": true
}
```

5. **Export your data:**
```bash
GET /api/export/users/me/export
```

## Versioning

The API follows semantic versioning:
- `v1` - Current stable version
- Version specified in URL path
- Backward compatibility maintained within major versions

## Deprecation Policy

- Deprecated endpoints marked in responses
- 6-month deprecation period
- Announcements via email and API responses
- Migration guides provided

## Contact

For API support or questions:
- Email: api-support@personal-concordance.com
- GitHub: github.com/personal-concordance/api
- Documentation: docs.personal-concordance.com/api