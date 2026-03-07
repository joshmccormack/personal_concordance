import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TopicPicker from '../components/TopicPicker';
import './BiblePassageFetcher.css';

interface Translation {
  code: string;
  id: string;
  name: string;
  language: string;
}

interface PassageData {
  reference: string;
  text: string;
  version: string;
  language: string;
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  translationName: string;
}

const BiblePassageFetcher: React.FC = () => {
  const { user } = useAuth();
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [selectedTranslation, setSelectedTranslation] = useState('KJV');
  const [reference, setReference] = useState('');
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [passage, setPassage] = useState<PassageData | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [savedPassages, setSavedPassages] = useState<string[]>([]);
  const [showTopicPicker, setShowTopicPicker] = useState(false);

  // Load available translations on mount
  useEffect(() => {
    loadTranslations();
  }, []);

  const loadTranslations = async () => {
    try {
      const response = await api.getBibleTranslations();
      if (response.success && response.data) {
        const loadedTranslations = response.data.translations || [];
        setTranslations(loadedTranslations);
        if (loadedTranslations.length > 0) {
          setSelectedTranslation(loadedTranslations[0].code);
        }
      }
    } catch (err) {
      console.error('Failed to load translations:', err);
    }
  };

  const handleFetchPassage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reference.trim()) {
      setError('Please enter a Bible reference');
      return;
    }

    setFetching(true);
    setError('');
    setMessage('');
    setPassage(null);

    try {
      const response = await api.fetchBiblePassage(reference, selectedTranslation);
      if (response.success && response.data) {
        setPassage(response.data.passage);
        setMessage('Passage fetched successfully!');
      } else {
        setError(response.error || 'Failed to fetch passage');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch passage');
    } finally {
      setFetching(false);
    }
  };

  const handleSavePassage = () => {
    if (!passage) return;
    setShowTopicPicker(true);
  };

  const handleSaveWithTopics = async (topicIds: string[]) => {
    if (!passage) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await api.saveBiblePassage(
        passage.reference,
        passage.version,
        undefined,
        topicIds
      );
      
      if (response.success) {
        setMessage('Passage saved to your collection!');
        setSavedPassages([...savedPassages, passage.reference]);
      } else {
        if (response.error?.includes('already saved')) {
          setError('You have already saved this passage');
        } else {
          setError(response.error || 'Failed to save passage');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save passage');
    } finally {
      setSaving(false);
    }
  };

  const getExampleReferences = () => [
    'John 3:16',
    'Psalms 23:1-6',
    'Genesis 1:1',
    'Romans 8:28',
    'Philippians 4:13',
    'Proverbs 3:5-6'
  ];

  return (
    <div className="bible-fetcher-container">
      <div className="page-header">
        <h1 className="page-title">Fetch Bible Passage</h1>
        <p className="page-subtitle">
          Search for Bible passages from multiple translations without uploading files
        </p>
      </div>

      <form onSubmit={handleFetchPassage} className="fetcher-form-card">
        <div className="form-row">
          <label htmlFor="translation" className="form-label">
            Translation
          </label>
          <select
            id="translation"
            value={selectedTranslation}
            onChange={(e) => setSelectedTranslation(e.target.value)}
            className="translation-select"
          >
            {translations.map((t) => (
              <option key={t.code} value={t.code}>
                {t.name} ({t.code})
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="reference" className="form-label">
            Bible Reference
          </label>
          <input
            type="text"
            id="reference"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g., John 3:16 or Psalms 23:1-6"
            required
            className="reference-input"
          />
        </div>

        <div className="examples-section">
          <span className="examples-label">Examples:</span>
          <div className="examples-list">
            {getExampleReferences().map((ref) => (
              <button
                key={ref}
                type="button"
                className="example-btn"
                onClick={() => setReference(ref)}
              >
                {ref}
              </button>
            ))}
          </div>
        </div>

        <button 
          type="submit" 
          disabled={fetching} 
          className="fetch-btn"
        >
          {fetching ? (
            <>
              <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2, marginRight: 8 }}></span>
              Fetching...
            </>
          ) : (
            'Fetch Passage'
          )}
        </button>

        {error && (
          <div className="alert alert-error">
            <span>⚠️</span> {error}
          </div>
        )}
        {message && (
          <div className="alert alert-success">
            <span>✓</span> {message}
          </div>
        )}
      </form>

      {passage && (
        <div className="passage-result-card">
          <div className="passage-header">
            <h2 className="passage-title">{passage.reference}</h2>
            <span className="translation-badge">{passage.translationName}</span>
          </div>
          
          <div className="passage-text">
            {passage.text}
          </div>

          <button
            onClick={handleSavePassage}
            disabled={saving || savedPassages.includes(passage.reference)}
            className="save-btn"
          >
            {saving 
              ? 'Saving...' 
              : savedPassages.includes(passage.reference) 
                ? '✓ Saved' 
                : 'Save to My Collection'
            }
          </button>
        </div>
      )}

      <div className="instructions-card">
        <h3 className="instructions-title">Supported Reference Formats</h3>
        <ul className="instructions-list">
          <li><strong>Single verse:</strong> John 3:16</li>
          <li><strong>Verse range:</strong> Genesis 1:1-3</li>
          <li><strong>Chapter:</strong> Psalms 23 (fetches entire chapter)</li>
        </ul>
        
        <h3 className="instructions-title">Available Translations</h3>
        <p className="instructions-text">
          Multiple English translations available including BSB, WEB, and more.
        </p>
      </div>

      <div className="alternative-card">
        <p className="alternative-text">Prefer to upload your own Bible translation?</p>
        <a href="/upload" className="link-btn">Go to Upload Page →</a>
      </div>

      {passage && (
        <TopicPicker
          isOpen={showTopicPicker}
          onClose={() => setShowTopicPicker(false)}
          onSave={handleSaveWithTopics}
          passageReference={passage.reference}
        />
      )}
    </div>
  );
};

export default BiblePassageFetcher;
