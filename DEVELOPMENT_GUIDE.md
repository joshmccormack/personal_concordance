# Personal Concordance Development Guide

Comprehensive guide for developers working on the Personal Concordance application.

## Table of Contents

- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Backend Development](#backend-development)
- [Frontend Development](#frontend-development)
- [Database](#database)
- [Testing](#testing)
- [Debugging](#debugging)
- [Performance Optimization](#performance-optimization)
- [Security Practices](#security-practices)
- [Internationalization](#internationalization)
- [Accessibility](#accessibility)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## Getting Started

### Prerequisites

- Node.js v18+ (LTS recommended)
- MongoDB v6+ (local or cloud)
- npm v9+ or yarn v1.22+
- Git v2.30+
- Code editor (VS Code recommended)

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/personal-concordance.git
cd personal-concordance
```

2. **Install dependencies:**
```bash
npm install
cd client && npm install
cd ..
```

3. **Set up environment variables:**
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

4. **Start development servers:**
```bash
npm run dev
```

This starts:
- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`

## Project Structure

```
personal-concordance/
├── client/                  # Frontend (React + TypeScript)
│   ├── public/              # Static assets
│   ├── src/                 # Source code
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── context/         # React context
│   │   ├── hooks/           # Custom hooks
│   │   ├── utils/           # Utility functions
│   │   ├── styles/          # CSS modules
│   │   ├── types/           # TypeScript types
│   │   ├── App.tsx          # Main app
│   │   └── index.tsx        # Entry point
│   └── ...
│
├── server/                  # Backend (Node.js + Express)
│   ├── config/              # Configuration
│   ├── controllers/         # Route handlers
│   ├── middleware/          # Express middleware
│   ├── models/              # Database models
│   ├── routes/              # API routes
│   ├── services/            # Business logic
│   ├── test/                # Tests
│   ├── utils/               # Utilities
│   ├── server.js            # Entry point
│   └── ...
│
├── .env                     # Environment variables
├── .gitignore               # Git ignore rules
├── package.json             # Root dependencies
├── README.md                # Project documentation
├── API_DOCUMENTATION.md     # API docs
├── DEVELOPMENT_GUIDE.md     # This file
└── ...
```

## Development Workflow

### Branching Strategy

- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Critical production fixes

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding/updating tests
- `chore`: Build process changes

### Pull Request Process

1. Create feature branch from `develop`
2. Implement feature with tests
3. Update documentation
4. Open PR to `develop`
5. Get code review approval
6. Merge to `develop`
7. Deploy to staging for testing
8. Merge to `main` for production

## Coding Standards

### JavaScript/TypeScript

- Use ES6+ features
- Prefer `const` over `let`
- Use arrow functions
- Follow Airbnb style guide
- TypeScript for new frontend code
- JSDoc comments for complex functions

### React

- Functional components with hooks
- TypeScript interfaces for props
- Custom hooks for logic reuse
- Context API for state management
- CSS Modules for styling
- PropTypes for prop validation

### Node.js

- Use async/await
- Error-first callbacks
- Modular design
- Proper error handling
- Environment variables for config

### CSS

- BEM methodology
- CSS Modules for scoping
- Responsive design first
- Variables for colors/sizes
- Avoid !important

## Backend Development

### Adding New API Endpoints

1. **Create route:**
```javascript
// server/routes/newRoute.js
const express = require('express');
const router = express.Router();
const newController = require('../controllers/newController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware.authenticate, newController.getItems);
router.post('/', authMiddleware.authenticate, newController.createItem);

module.exports = router;
```

2. **Create controller:**
```javascript
// server/controllers/newController.js
const NewModel = require('../models/NewModel');
const errorHandler = require('../utils/errorHandler');

const newController = {
  async getItems(req, res) {
    try {
      const items = await NewModel.findAll();
      res.json(items);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get items');
    }
  },
  
  async createItem(req, res) {
    try {
      const item = await NewModel.create(req.body);
      res.status(201).json(item);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to create item');
    }
  }
};

module.exports = newController;
```

3. **Add to server:**
```javascript
// server/server.js
const newRoutes = require('./routes/newRoute');
// ...
app.use('/api/new', newRoutes);
```

### Database Models

Use Mongoose for MongoDB:
```javascript
const mongoose = require('mongoose');

const newSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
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
  }
}, {
  timestamps: true
});

newSchema.index({ name: 1, createdBy: 1 }, { unique: true });

module.exports = mongoose.model('NewModel', newSchema);
```

### Authentication

Use the existing auth middleware:
```javascript
const authMiddleware = require('../middleware/auth');

// Protected route
router.get('/protected', authMiddleware.authenticate, controller.protectedMethod);

// Admin-only route
router.get('/admin', authMiddleware.authenticate, authMiddleware.authorize('admin'), controller.adminMethod);
```

## Frontend Development

### Adding New Pages

1. **Create page component:**
```tsx
// client/src/pages/NewPage.tsx
import React from 'react';
import { useAuth } from '../context/AuthContext';

const NewPage = () => {
  const { user } = useAuth();

  return (
    <div className="new-page">
      <h1>New Page</h1>
      <p>Welcome, {user?.username}!</p>
    </div>
  );
};

export default NewPage;
```

2. **Add to router:**
```tsx
// client/src/App.tsx
import NewPage from './pages/NewPage';

// ... in Routes component
<Route path="/new" element={<PrivateRoute><NewPage /></PrivateRoute>} />
```

### API Services

Create reusable API services:
```javascript
// client/src/services/newService.js
import api from './api';

const newService = {
  async getItems() {
    const response = await api.get('/new');
    return response.data;
  },
  
  async createItem(itemData) {
    const response = await api.post('/new', itemData);
    return response.data;
  }
};

export default newService;
```

### State Management

Use Context API for global state:
```javascript
// client/src/context/NewContext.js
import React, { createContext, useContext, useState } from 'react';

const NewContext = createContext();

export const NewProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await newService.getItems();
      setItems(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <NewContext.Provider value={{ items, loading, error, fetchItems }}>
      {children}
    </NewContext.Provider>
  );
};

export const useNew = () => useContext(NewContext);
```

## Database

### MongoDB Setup

1. Install MongoDB locally or use cloud service
2. Configure connection in `.env`:
```
MONGODB_URI=mongodb://localhost:27017/personal_concordance
```

3. For production, use connection pooling:
```javascript
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  poolSize: 10,
  serverSelectionTimeoutMS: 5000
});
```

### Data Modeling Tips

- Use references for relationships
- Index frequently queried fields
- Consider embedding for 1:1 relationships
- Use references for 1:N relationships
- Implement proper data validation
- Add timestamps to all models

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Writing Tests

Use Jest and Supertest:
```javascript
// server/test/new.test.js
const request = require('supertest');
const app = require('../server');
const NewModel = require('../models/NewModel');

describe('New API', () => {
  let testItem;
  let authToken;

  beforeAll(async () => {
    // Setup test data
    testItem = await NewModel.create({ name: 'Test Item' });
    
    // Login to get token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'testpass' });
    
    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    // Cleanup
    await NewModel.deleteMany({});
  });

  describe('GET /api/new', () => {
    it('should return all items', async () => {
      const response = await request(app)
        .get('/api/new')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBeTruthy();
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/new', () => {
    it('should create a new item', async () => {
      const newItem = { name: 'New Test Item' };
      
      const response = await request(app)
        .post('/api/new')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newItem)
        .expect(201);

      expect(response.body.name).toBe(newItem.name);
      expect(response.body._id).toBeDefined();
    });
  });
});
```

### Test Coverage

Aim for 80%+ coverage:
- Unit tests for utility functions
- Integration tests for API endpoints
- Error case testing
- Edge case testing

## Debugging

### Backend Debugging

1. Use `console.log` for quick debugging
2. Use Node.js debugger:
```bash
node inspect server/server.js
```
3. Use VS Code debug configuration
4. Check MongoDB logs
5. Use Postman for API testing

### Frontend Debugging

1. Use React DevTools
2. Use browser DevTools
3. Add `debugger` statements
4. Use `console.log` with meaningful labels
5. Check network requests
6. Use Redux DevTools (if applicable)

### Common Issues

**CORS Errors:**
- Ensure `ALLOWED_ORIGINS` includes your frontend URL
- Check CORS middleware configuration

**Authentication Failures:**
- Verify JWT secret matches
- Check token expiration
- Validate token format

**Database Connection Issues:**
- Verify MongoDB is running
- Check connection string
- Test with MongoDB Compass

## Performance Optimization

### Backend Optimization

1. **Database:**
- Add proper indexes
- Optimize queries
- Use projection to limit fields
- Implement pagination

2. **API:**
- Use caching (Redis)
- Implement rate limiting
- Compress responses
- Use streaming for large responses

3. **Code:**
- Avoid blocking operations
- Use connection pooling
- Implement proper error handling
- Use async/await properly

### Frontend Optimization

1. **React:**
- Use `React.memo` for components
- Implement virtualization for lists
- Use `useMemo` and `useCallback`
- Avoid unnecessary re-renders

2. **Network:**
- Implement client-side caching
- Use optimistic updates
- Bundle and minify assets
- Use code splitting

3. **Assets:**
- Optimize images
- Use lazy loading
- Compress assets
- Use CDN for static assets

## Security Practices

### Authentication
- Use strong JWT secrets
- Implement token expiration
- Use refresh tokens
- Store tokens securely

### Data Protection
- Hash passwords with bcrypt
- Encrypt sensitive data
- Use HTTPS everywhere
- Implement CORS properly

### Input Validation
- Validate all user input
- Sanitize database queries
- Use parameterized queries
- Implement rate limiting

### Dependencies
- Regularly update dependencies
- Audit for vulnerabilities
- Use trusted packages only
- Monitor for security issues

## Internationalization

### Setup

1. Install i18n packages:
```bash
npm install i18next react-i18next
```

2. Create translation files:
```
public/locales/en/translation.json
public/locales/es/translation.json
```

3. Initialize i18n:
```javascript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: require('./public/locales/en/translation.json') },
    es: { translation: require('./public/locales/es/translation.json') }
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});
```

### Usage

```javascript
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { t, i18n } = useTranslation();

  return (
    <div>
      <h1>{t('welcome')}</h1>
      <button onClick={() => i18n.changeLanguage('es')}>Español</button>
    </div>
  );
};
```

## Accessibility

### General Guidelines

- Use semantic HTML
- Provide alt text for images
- Ensure keyboard navigation
- Use proper contrast ratios
- Add ARIA attributes

### React Accessibility

```javascript
// Good
<button onClick={handleClick} aria-label="Close menu">
  <span aria-hidden="true">×</span>
</button>

// Bad
<div onClick={handleClick}>×</div>
```

### Testing Accessibility

1. Use browser accessibility tools
2. Test with screen readers
3. Use keyboard-only navigation
4. Check color contrast
5. Use automated tools (axe, Lighthouse)

## Deployment

### Production Build

```bash
# Build frontend
npm run build

# Start production server
npm start
```

### Docker Deployment

```bash
# Build image
docker build -t personal-concordance .

# Run container
docker run -p 5000:5000 \
  -e MONGODB_URI=mongodb://host:port/db \
  -e JWT_SECRET=your_secret \
  -d personal-concordance
```

### Cloud Deployment

**AWS:**
- Use ECS or Elastic Beanstalk
- Set up RDS for MongoDB
- Configure load balancing
- Set up CloudFront CDN

**Heroku:**
```bash
heroku create
heroku config:set MONGODB_URI=your_uri JWT_SECRET=your_secret
git push heroku main
```

**Vercel (Frontend):**
- Connect GitHub repository
- Set environment variables
- Automatic deployments on push

## Troubleshooting

### Common Issues & Solutions

**Issue: MongoDB connection fails**
- Check MongoDB is running
- Verify connection string
- Check firewall settings
- Test with MongoDB Compass

**Issue: CORS errors**
- Add frontend URL to `ALLOWED_ORIGINS`
- Check CORS middleware
- Ensure no typos in URLs

**Issue: Authentication fails**
- Verify JWT secret
- Check token expiration
- Validate user credentials
- Test with Postman

**Issue: Tests failing**
- Check test database connection
- Verify test data cleanup
- Update test expectations
- Run tests individually

**Issue: Frontend not updating**
- Clear browser cache
- Restart development server
- Check for JavaScript errors
- Verify API responses

## Contributing

### How to Contribute

1. Fork the repository
2. Create a feature branch
3. Implement changes
4. Write tests
5. Update documentation
6. Open pull request

### Code Review Guidelines

- Follow existing patterns
- Write clear commit messages
- Include tests
- Update documentation
- Keep changes focused
- Respond to feedback

### Community

- Join our Discord server
- Participate in discussions
- Help with issues
- Suggest features
- Share your use cases

## Additional Resources

- [React Documentation](https://reactjs.org/docs/getting-started.html)
- [Node.js Documentation](https://nodejs.org/en/docs/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Accessibility Guidelines](https://www.w3.org/WAI/standards-guidelines/)

## License

This project is open source under the MIT License. See [LICENSE](LICENSE) for details.

## Support

For development-related questions:
- Open GitHub issues
- Check existing discussions
- Review documentation
- Contact maintainers

## Changelog

### Development Guide Updates

**v1.0.0** - Initial release
- Complete development guide
- Best practices included
- Troubleshooting section

**v1.1.0** - Planned updates
- Advanced testing strategies
- Performance optimization guide
- Security best practices

## Contact

For development questions or contributions:
- Email: dev@personal-concordance.com
- GitHub: github.com/personal-concordance
- Discord: discord.gg/personal-concordance