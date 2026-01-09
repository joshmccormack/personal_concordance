module.exports = {
  // Database configuration
  db: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/personal_concordance',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      useCreateIndex: true,
      useFindAndModify: false
    }
  },
  
  // Server configuration
  server: {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'development'
  },
  
  // JWT configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
    resetTokenExpiresIn: '1h'
  },
  
  // File upload configuration
  upload: {
    limit: process.env.UPLOAD_LIMIT || '10mb',
    maxFileSize: process.env.MAX_FILE_SIZE || 10485760, // 10MB
    allowedFileTypes: ['.txt', '.pdf', '.docx', '.epub']
  },
  
  // Pagination configuration
  pagination: {
    defaultLimit: 20,
    maxLimit: 100
  },
  
  // Supported Bible versions
  bibleVersions: [
    'KJV', 'NKJV', 'NIV', 'ESV', 'NLT', 'NASB', 'AMP', 'CSB',
    'RSV', 'NRSV', 'MEV', 'WEB', 'ASV', 'YLT', 'DBY'
  ],
  
  // Supported languages
  languages: [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'it', name: 'Italian' },
    { code: 'ru', name: 'Russian' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' }
  ]
};