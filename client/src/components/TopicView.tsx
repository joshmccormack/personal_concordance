import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Topic, Passage, User, SearchResults } from '../types/index';
import api from '../services/api';
import './TopicView.css';

interface TopicViewProps {
  onClose?: () => void;
}

const TopicView: React.FC<TopicViewProps> = ({ onClose }) => {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [passages, setPassages] = useState<SearchResults<Passage> | null>(null);
  const [editing, setEditing] = useState<boolean>(false);
  const [editData, setEditData] = useState<Partial<Topic>>({});
  const [copying, setCopying] = useState<boolean>(false);
  const [copyPassages, setCopyPassages] = useState<boolean>(true);

  useEffect(() => {
    if (!topicId) {
      setError('No topic ID provided');
      setLoading(false);
      return;
    }

    const fetchTopicData = async () => {
      try {
        setLoading(true);
        
        // Fetch topic details
        const topicResponse = await api.getTopicById(topicId);
        if (!topicResponse.success || !topicResponse.data) {
          throw new Error(topicResponse.error || 'Failed to fetch topic');
        }
        
        // Fetch passages for this topic
        const passagesResponse = await api.getTopicPassages(topicId);
        
        setTopic(topicResponse.data);
        setPassages(passagesResponse.success && passagesResponse.data ? passagesResponse.data : null);
        setEditData({
          name: topicResponse.data.name,
          description: topicResponse.data.description || '',
          isPublic: topicResponse.data.isPublic
        });
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load topic data');
      } finally {
        setLoading(false);
      }
    };

    fetchTopicData();
  }, [topicId]);

  const handleEditToggle = () => {
    setEditing(!editing);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSaveTopic = async () => {
    if (!topic || !editData.name?.trim()) return;
    
    try {
      const response = await api.updateTopic(topic._id, editData);
      
      if (response.success && response.data) {
        setTopic(response.data);
        setEditing(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update topic');
    }
  };

  const handleCopyTopic = async () => {
    if (!topicId) return;
    
    try {
      setCopying(true);
      const response = await api.copyTopicToUser(topicId, copyPassages);
      
      if (response.success && response.data) {
        navigate(`/topics/${response.data._id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to copy topic');
    } finally {
      setCopying(false);
    }
  };

  const handlePassageClick = (passageId: string) => {
    navigate(`/passages/${passageId}`);
  };

  const handleDeleteTopic = async () => {
    if (!topic || !window.confirm('Are you sure you want to delete this topic? This cannot be undone.')) return;
    
    try {
      const response = await api.deleteTopic(topic._id);
      
      if (response.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete topic');
    }
  };

  if (loading) {
    return (
      <div className="topic-view loading">
        <div className="spinner"></div>
        <p>Loading topic...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="topic-view error">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={() => onClose ? onClose() : navigate('/')}>Close</button>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="topic-view not-found">
        <h3>Topic Not Found</h3>
        <p>The requested topic could not be found.</p>
        <button onClick={() => onClose ? onClose() : navigate('/')}>Close</button>
      </div>
    );
  }

  const isOwner = api.isAuthenticated() && 
                  topic.createdBy && 
                  typeof topic.createdBy !== 'string' &&
                  topic.createdBy._id === api.getCurrentUserFromStorage()?._id;

  return (
    <div className="topic-view">
      <div className="topic-header">
        <div className="topic-info">
          {editing ? (
            <div className="topic-edit-form">
              <input
                type="text"
                name="name"
                value={editData.name || ''}
                onChange={handleInputChange}
                className="topic-name-input"
                placeholder="Topic name"
              />
              <textarea
                name="description"
                value={editData.description || ''}
                onChange={handleInputChange}
                className="topic-description-input"
                placeholder="Topic description"
                rows={3}
              />
              <label className="privacy-toggle">
                <input
                  type="checkbox"
                  name="isPublic"
                  checked={editData.isPublic || false}
                  onChange={handleInputChange}
                />
                Public Topic
              </label>
            </div>
          ) : (
            <>
              <h2 className="topic-name">{topic.name}</h2>
              {topic.description && (
                <p className="topic-description">{topic.description}</p>
              )}
              <div className="topic-meta">
                <span className="topic-owner">
                  Created by: {typeof topic.createdBy === 'string' ? topic.createdBy : topic.createdBy?.username}
                </span>
                {topic.isPublic ? null : <span className="private-badge">Private Topic</span>}
              </div>
            </>
          )}
        </div>
        
        <div className="topic-actions">
          <button className="close-button" onClick={() => onClose ? onClose() : navigate('/')}>×</button>
          
          {isOwner && (
            <>
              {editing ? (
                <>
                  <button 
                    onClick={handleSaveTopic}
                    className="save-button"
                    disabled={!editData.name?.trim()}
                  >
                    Save
                  </button>
                  <button onClick={handleEditToggle} className="cancel-button">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={handleEditToggle} className="edit-button">Edit</button>
                  <button onClick={handleDeleteTopic} className="delete-button">Delete</button>
                </>
              )}
            </>
          )}
          
          {!isOwner && api.isAuthenticated() && (
            <button 
              onClick={() => setCopying(true)}
              className="copy-button"
              disabled={copying}
            >
              {copying ? 'Copying...' : 'Copy to My Topics'}
            </button>
          )}
        </div>
      </div>

      {copying && (
        <div className="copy-modal">
          <div className="copy-modal-content">
            <h3>Copy Topic to Your Concordance</h3>
            <p>Would you like to copy the associated passages as well?</p>
            <label className="copy-option">
              <input
                type="checkbox"
                checked={copyPassages}
                onChange={() => setCopyPassages(!copyPassages)}
              />
              Copy {passages?.total || 0} passages
            </label>
            <div className="copy-actions">
              <button 
                onClick={handleCopyTopic}
                disabled={copying}
                className="confirm-copy"
              >
                {copying ? 'Copying...' : 'Confirm Copy'}
              </button>
              <button 
                onClick={() => setCopying(false)}
                disabled={copying}
                className="cancel-copy"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="topic-content">
        <div className="topic-stats">
          <h3>Topic Statistics</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{passages?.total || 0}</div>
              <div className="stat-label">Passages</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{topic.passages?.length || 0}</div>
              <div className="stat-label">Direct References</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{topic.sharedWith?.length || 0}</div>
              <div className="stat-label">Shared With</div>
            </div>
          </div>
        </div>

        <div className="topic-passages">
          <h3>Passages in This Topic ({passages?.total || 0})</h3>
          
          {passages && passages.total === 0 ? (
            <p className="no-passages">No passages have been added to this topic yet.</p>
          ) : (
            <div className="passages-list">
              {passages?.results.map(passage => (
                <div 
                  key={passage._id} 
                  className="passage-card" 
                  onClick={() => handlePassageClick(passage._id)}
                >
                  <div className="passage-reference">
                    <strong>{passage.reference}</strong> ({passage.version})
                  </div>
                  <div className="passage-text-preview">
                    {passage.text.substring(0, 150)}{passage.text.length > 150 ? '...' : ''}
                  </div>
                  <div className="passage-meta">
                    <span className="passage-book">{passage.book} {passage.chapter}:{passage.verseStart}</span>
                    {passage.verseEnd && <span>-{passage.verseEnd}</span>}
                  </div>
                  {passage.tags && passage.tags.length > 0 && (
                    <div className="passage-tags">
                      {passage.tags.map(tag => (
                        <span key={tag} className="tag">#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopicView;