const multer = require('multer');
const path = require('path');
const { upload: uploadConfig } = require('../config/config');

class FileUploadService {
  
  static getUploadMiddleware() {
    // Configure storage
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, 'uploads/');
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
      }
    });
    
    // File filter to only allow certain file types
    const fileFilter = (req, file, cb) => {
      const allowedExtensions = uploadConfig.allowedFileTypes.map(ext => ext.toLowerCase());
      const fileExt = path.extname(file.originalname).toLowerCase();
      
      if (allowedExtensions.includes(fileExt)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only ' + allowedExtensions.join(', ') + ' are allowed.'), false);
      }
    };
    
    return multer({
      storage: storage,
      fileFilter: fileFilter,
      limits: {
        fileSize: uploadConfig.maxFileSize
      }
    });
  }
  
  static getTextFromFile(file) {
    return new Promise((resolve, reject) => {
      const fs = require('fs');
      const filePath = path.join('uploads/', file.filename);
      
      fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
          reject(err);
        } else {
          resolve(data);
        }
      });
    });
  }
  
  static cleanupUpload(file) {
    return new Promise((resolve, reject) => {
      const fs = require('fs');
      const filePath = path.join('uploads/', file.filename);
      
      fs.unlink(filePath, (err) => {
        if (err) {
          console.error('Error cleaning up upload:', err);
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
}

module.exports = FileUploadService;