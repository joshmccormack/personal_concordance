import React, { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const BibleUpload: React.FC = () => {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [version, setVersion] = useState('');
  const [language, setLanguage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file || !version || !language) {
      setMessage('Please fill all fields and select a file');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('version', version);
      formData.append('language', language);
      formData.append('userId', user?.id || '');

      const response = await api.uploadBibleFile(file, version, language);
      setMessage(`Upload successful! ${response.data?.count || 0} passages added.`);
    } catch (error) {
      console.error('Upload error:', error);
      setMessage('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bible-upload-container">
      <h2>Upload Bible Translation</h2>
      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-group">
          <label htmlFor="version">Version Name:</label>
          <input
            type="text"
            id="version"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            placeholder="e.g., ESV, NIV, KJV"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="language">Language:</label>
          <input
            type="text"
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            placeholder="e.g., English, Spanish"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="file">Bible File (JSON/CSV):</label>
          <input
            type="file"
            id="file"
            onChange={handleFileChange}
            accept=".json,.csv"
            required
          />
        </div>

        <button type="submit" disabled={uploading} className="upload-button">
          {uploading ? 'Uploading...' : 'Upload Bible'}
        </button>

        {message && <p className="upload-message">{message}</p>}
      </form>

      <div className="upload-instructions">
        <h3>File Format Instructions</h3>
        <p>Please upload a JSON or CSV file with the following structure:</p>
        <pre>
{`[
  {
    "reference": "John 3:16",
    "text": "For God so loved the world...",
    "book": "John",
    "chapter": 3,
    "verseStart": 16,
    "verseEnd": 16
  },
  ...
]`}
        </pre>
      </div>
    </div>
  );
};

export default BibleUpload;