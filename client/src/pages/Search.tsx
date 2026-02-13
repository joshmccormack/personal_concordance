import React, { useState } from 'react';
import { Passage, Topic, User, SearchResults } from '../types/index';
import api from '../services/api';
import { Link } from 'react-router-dom';
import './Search.css';

const Search: React.FC = () => {
  const [searchType, setSearchType] = useState<'passages' | 'topics' | 'users'>('passages');
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<SearchResults<Passage | Topic | User> | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [advancedSearch, setAdvancedSearch] = useState<boolean>(false);
  const [filters, setFilters] = useState({
    book: '',
    version: '',
    language: '',
    minChapter: '',
    maxChapter: ''
  });

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (!query.trim()) {
      setError('Please enter a search query');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      let response;
      
      if (searchType === 'passages') {
        if (advancedSearch) {
          response = await api.advancedPassageSearch(query, {
            book: filters.book || undefined,
            version: filters.version || undefined,
            language: filters.language || undefined,
            minChapter: filters.minChapter ? parseInt(filters.minChapter) : undefined,
            maxChapter: filters.maxChapter ? parseInt(filters.maxChapter) : undefined
          });
        } else {
          response = await api.searchPassages(query);
        }
      } else if (searchType === 'topics') {
        response = await api.searchTopics(query);
      } else {
        response = await api.searchUsers(query);
      }
      
      if (response.success && response.data) {
        setResults(response.data);
      } else {
        throw new Error(response.error || 'Search failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const renderResults = () => {
    if (!results || results.total === 0) {
      return <p className="no-results">No results found. Try a different search query.</p>;
    }
    
    return (
      <div className="search-results">
        <div className="results-header">
          <h3>Search Results ({results.total} found)</h3>
          <p>Showing {results.results.length} of {results.total} results</p>
        </div>
        
        <div className="results-list">
          {results.results.map((item: any, index: number) => (
            <div key={index} className="result-item">
              {searchType === 'passages' && (
                <PassageResult passage={item as Passage} />
              )}
              {searchType === 'topics' && (
                <TopicResult topic={item as Topic} />
              )}
              {searchType === 'users' && (
                <UserResult user={item as User} />
              )}
            </div>
          ))}
        </div>
        
        {results.totalPages > 1 && (
          <div className="pagination">
            <button disabled={results.page === 1}>Previous</button>
            <span>Page {results.page} of {results.totalPages}</span>
            <button disabled={results.page === results.totalPages}>Next</button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="search-page">
      <div className="search-container">
        <h1>Search Your Concordance</h1>
        
        <div className="search-tabs">
          <button 
            className={`tab-button ${searchType === 'passages' ? 'active' : ''}`}
            onClick={() => setSearchType('passages')}
          >
            Passages
          </button>
          <button 
            className={`tab-button ${searchType === 'topics' ? 'active' : ''}`}
            onClick={() => setSearchType('topics')}
          >
            Topics
          </button>
          <button 
            className={`tab-button ${searchType === 'users' ? 'active' : ''}`}
            onClick={() => setSearchType('users')}
          >
            Users
          </button>
        </div>
        
        <div className="search-form-container">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-group">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${searchType}...`}
                disabled={loading}
                className="search-input"
              />
              <button type="submit" disabled={loading} className="search-button">
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
            
            {searchType === 'passages' && (
              <div className="advanced-search-toggle">
                <label>
                  <input
                    type="checkbox"
                    checked={advancedSearch}
                    onChange={() => setAdvancedSearch(!advancedSearch)}
                  />
                  Advanced Search
                </label>
              </div>
            )}
            
            {advancedSearch && searchType === 'passages' && (
              <div className="advanced-filters">
                <div className="filter-group">
                  <label>Book:</label>
                  <input
                    type="text"
                    name="book"
                    value={filters.book}
                    onChange={handleFilterChange}
                    placeholder="e.g., Genesis"
                  />
                </div>
                
                <div className="filter-group">
                  <label>Version:</label>
                  <select name="version" value={filters.version} onChange={handleFilterChange}>
                    <option value="">All Versions</option>
                    <option value="KJV">KJV</option>
                    <option value="ESV">ESV</option>
                    <option value="NIV">NIV</option>
                    <option value="NASB">NASB</option>
                  </select>
                </div>
                
                <div className="filter-group">
                  <label>Language:</label>
                  <select name="language" value={filters.language} onChange={handleFilterChange}>
                    <option value="">All Languages</option>
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                  </select>
                </div>
                
                <div className="filter-group">
                  <label>Chapter Range:</label>
                  <div className="chapter-range">
                    <input
                      type="number"
                      name="minChapter"
                      value={filters.minChapter}
                      onChange={handleFilterChange}
                      placeholder="Min"
                      min="1"
                    />
                    <span>to</span>
                    <input
                      type="number"
                      name="maxChapter"
                      value={filters.maxChapter}
                      onChange={handleFilterChange}
                      placeholder="Max"
                      min="1"
                    />
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
        
        {error && <div className="search-error">{error}</div>}
        
        {results && renderResults()}
      </div>
    </div>
  );
};

const PassageResult: React.FC<{ passage: Passage }> = ({ passage }) => (
  <Link to={`/passages/${passage._id}`} className="passage-result">
    <div className="passage-reference">{passage.reference}</div>
    <div className="passage-text">{passage.text.substring(0, 150)}...</div>
    <div className="passage-meta">
      <span className="passage-version">{passage.version}</span>
      <span className="passage-book">{passage.book} {passage.chapter}:{passage.verseStart}</span>
    </div>
  </Link>
);

const TopicResult: React.FC<{ topic: Topic }> = ({ topic }) => (
  <Link to={`/topics/${topic._id}`} className="topic-result">
    <div className="topic-name">{topic.name}</div>
    {topic.description && (
      <div className="topic-description">{topic.description.substring(0, 100)}...</div>
    )}
    <div className="topic-meta">
      <span className="topic-owner">
        {typeof topic.createdBy === 'string' ? topic.createdBy : topic.createdBy?.username}
      </span>
      <span className="topic-count">{topic.passages?.length || 0} passages</span>
      {topic.isPublic ? null : <span className="private-badge">Private</span>}
    </div>
  </Link>
);

const UserResult: React.FC<{ user: User }> = ({ user }) => (
  <Link to={`/users/${user._id}`} className="user-result">
    <div className="user-info">
      <div className="user-name">{user.name || user.username}</div>
      <div className="user-email">{user.email}</div>
    </div>
    {user.bio && <div className="user-bio">{user.bio.substring(0, 100)}...</div>}
  </Link>
);

export default Search;