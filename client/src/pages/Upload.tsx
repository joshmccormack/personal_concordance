import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Upload.css';

const Upload: React.FC = () => {
  const [uploadMethod, setUploadMethod] = useState<'file' | 'text'>('file');
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState<string>('');
  const [version, setVersion] = useState<string>('ESV');
  const [language, setLanguage] = useState<string>('en');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [results, setResults] = useState<any>(null);
  
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if ((uploadMethod === 'file' && !file) || (uploadMethod === 'text' && !text.trim())) {
      setError('Please provide content to upload');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      
      let response;
      
      if (uploadMethod === 'file' && file) {
        response = await api.uploadBibleFile(file, version, language);
      } else {
        response = await api.uploadBibleText(text, version, language);
      }
      
      if (response.success && response.data) {
        setSuccess(true);
        setResults(response.data);
        
        // Reset form
        setFile(null);
        setText('');
      } else {
        throw new Error(response.error || 'Upload failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-container">
        <h1>Upload Bible Text</h1>
        <p className="upload-subtitle">
          Upload Bible passages to add them to your personal concordance
        </p>
        
        <div className="upload-method-tabs">
          <button 
            className={`method-tab ${uploadMethod === 'file' ? 'active' : ''}`}
            onClick={() => setUploadMethod('file')}
          >
            Upload File
          </button>
          <button 
            className={`method-tab ${uploadMethod === 'text' ? 'active' : ''}`}
            onClick={() => setUploadMethod('text')}
          >
            Paste Text
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="upload-form">
          {uploadMethod === 'file' ? (
            <div className="file-upload-section">
              <div className="file-upload-box">
                <input 
                  type="file"
                  id="file-upload"
                  onChange={handleFileChange}
                  accept=".txt,.pdf,.docx,.epub"
                  style={{ display: 'none' }}
                />
                <label htmlFor="file-upload" className="file-upload-label">
                  {file ? file.name : 'Choose a file or drag it here'}
                </label>
                <p className="file-instructions">
                  Supported formats: .txt, .pdf, .docx, .epub
                </p>
              </div>
            </div>
          ) : (
            <div className="text-upload-section">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste Bible text here...\n\nExample:\nGenesis 1:1\nIn the beginning God created the heavens and the earth.\n\nGenesis 1:2\nThe earth was without form and void..."
                rows={10}
                className="text-upload-area"
              />
            </div>
          )}
          
          <div className="upload-options">
            <div className="option-group">
              <label htmlFor="version">Bible Version:</label>
              <select 
                id="version"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
              >
                <option value="KJV">King James Version (KJV)</option>
                <option value="ESV">English Standard Version (ESV)</option>
                <option value="NIV">New International Version (NIV)</option>
                <option value="NASB">New American Standard Bible (NASB)</option>
                <option value="NLT">New Living Translation (NLT)</option>
              </select>
            </div>
            
            <div className="option-group">
              <label htmlFor="language">Language:</label>
              <select 
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
            </div>
          </div>
          
          <button type="submit" className="upload-button" disabled={loading}>
            {loading ? 'Uploading...' : 'Upload and Parse'}
          </button>
        </form>
        
        {error && <div className="upload-error">{error}</div>}
        
        {success && results && (
          <div className="upload-success">
            <h3>Upload Successful!</h3>
            <p>Successfully parsed and saved {results.count} passages:</p>
            <ul className="upload-results">
              {results.passages.slice(0, 5).map((passage: any) => (
                <li key={passage.id}>
                  <strong>{passage.reference}</strong>: {passage.text}
                </li>
              ))}
              {results.passages.length > 5 && (
                <li>... and {results.passages.length - 5} more</li>
              )}
            </ul>
            <button 
              onClick={() => navigate('/dashboard')}
              className="view-dashboard"
            >
              View in Dashboard
            </button>
          </div>
        )}
        
        <div className="upload-tips">
          <h4>Upload Tips</h4>
          <ul>
            <li>Include passage references (e.g., "Genesis 1:1") for best parsing</li>
            <li>Supported formats: plain text, PDF, Word, ePub</li>
            <li>Each verse should be on its own line or clearly separated</li>
            <li>Large files may take longer to process</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Upload;