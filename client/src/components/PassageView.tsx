import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Passage, Topic, User, SearchResults } from '../types/index';
import api from '../services/api';
import PassageHighlight from './PassageHighlight';
import './PassageView.css';

interface PassageViewProps {
  onClose?: () => void;
}

const PassageView: React.FC<PassageViewProps> = ({ onClose }) => {
  const { passageId } = useParams<{ passageId: string }>();
  const navigate = useNavigate();
  const [passage, setPassage] = useState<Passage | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [usersWhoSaved, setUsersWhoSaved] = useState<SearchResults<{
    user: User;
    savedAt: string;
    topics: Topic[];
    notes?: string;
    isFavorite: boolean;
  }> | null>(null);
  const [activeTab, setActiveTab] = useState<'passage' | 'topics' | 'users'>('passage');
  const [newNote, setNewNote] = useState<string>('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [availableTopics, setAvailableTopics] = useState<Topic[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (!passageId) {
      setError('No passage ID provided');
      setLoading(false);
      return;
    }

    const fetchPassageData = async () => {
      try {
        setLoading(true);
        
        // Fetch passage details
        const passageResponse = await api.getPassageById(passageId);
        if (!passageResponse.success || !passageResponse.data) {
          throw new Error(passageResponse.error || 'Failed to fetch passage');
        }
        
        // Fetch topics for this passage
        const topicsResponse = await api.getPassageTopics(passageId);
        
        // Fetch users who saved this passage
        const usersResponse = await api.getUsersWhoSavedPassage(passageId);
        
        // Fetch user's topics for assignment
        const currentUser = api.getCurrentUserFromStorage();
        if (currentUser) {
          const userTopicsResponse = await api.getUserTopics(currentUser._id);
          if (userTopicsResponse.success && userTopicsResponse.data) {
            setAvailableTopics(userTopicsResponse.data.results);
          }
        }
        
        setPassage(passageResponse.data);
        setTopics(topicsResponse.success && topicsResponse.data ? topicsResponse.data.results : []);
        setUsersWhoSaved(usersResponse.success && usersResponse.data ? usersResponse.data : null);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load passage data');
      } finally {
        setLoading(false);
      }
    };

    fetchPassageData();
  }, [passageId]);

  const handleSaveNote = async () => {
    if (!passage || !newNote.trim() || !api.isAuthenticated()) return;
    
    try {
      setIsSaving(true);
      
      // Update passage with new note
      const response = await api.updatePassage(passage._id, {
        notes: newNote
      });
      
      if (response.success && response.data) {
        setPassage(response.data);
        setNewNote('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssignTopics = async () => {
    if (!passage || selectedTopics.length === 0 || !api.isAuthenticated()) return;
    
    try {
      setIsSaving(true);
      
      // This would typically be handled by creating/updating UserPassage relationships
      // For now, we'll just update the passage with topic references
      const response = await api.updatePassage(passage._id, {
        tags: selectedTopics
      });
      
      if (response.success && response.data) {
        setPassage(response.data);
        setSelectedTopics([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign topics');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTopicClick = (topicId: string) => {
    navigate(`/topics/${topicId}`);
  };

  const handleUserClick = (userId: string) => {
    navigate(`/users/${userId}`);
  };

  if (loading) {
    return (
      <div className="passage-view loading">
        <div className="spinner"></div>
        <p>Loading passage...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="passage-view error">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={() => onClose ? onClose() : navigate('/')}>Close</button>
      </div>
    );
  }

  if (!passage) {
    return (
      <div className="passage-view not-found">
        <h3>Passage Not Found</h3>
        <p>The requested passage could not be found.</p>
        <button onClick={() => onClose ? onClose() : navigate('/')}>Close</button>
      </div>
    );
  }

  return (
    <div className="passage-view">
      <div className="passage-header">
        <div className="passage-reference">
          <h2>{passage.reference}</h2>
          <p className="version-language">
            {passage.version} ({passage.language}) | {passage.book} {passage.chapter}:{passage.verseStart}
            {passage.verseEnd ? `-${passage.verseEnd}` : ''}
          </p>
        </div>
        <button className="close-button" onClick={() => onClose ? onClose() : navigate('/')}>×</button>
      </div>

      <div className="passage-tabs">
        <button 
          className={`tab-button ${activeTab === 'passage' ? 'active' : ''}`}
          onClick={() => setActiveTab('passage')}
        >
          Passage
        </button>
        <button 
          className={`tab-button ${activeTab === 'topics' ? 'active' : ''}`}
          onClick={() => setActiveTab('topics')}
        >
          Topics ({topics.length})
        </button>
        <button 
          className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users ({usersWhoSaved?.total || 0})
        </button>
      </div>

      <div className="passage-content">
        {activeTab === 'passage' && (
          <div className="passage-text-section">
            <div className="passage-text-section">
              {api.isAuthenticated() ? (
                <PassageHighlight
                  passage={passage}
                  onHighlightSave={(text, color) => {
                    console.log(`Highlight saved: ${text} with color ${color}`);
                  }}
                />
              ) : (
                <div className="passage-text">
                  <p>{passage.text}</p>
                </div>
              )}
            </div>

            {passage.notes && (
              <div className="passage-notes">
                <h4>Your Notes</h4>
                <p>{passage.notes}</p>
              </div>
            )}

            {api.isAuthenticated() && (
              <div className="passage-actions">
                <div className="note-section">
                  <h4>Add Note</h4>
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add your personal notes about this passage..."
                    rows={4}
                  />
                  <button 
                    onClick={handleSaveNote}
                    disabled={isSaving || !newNote.trim()}
                    className="save-button"
                  >
                    {isSaving ? 'Saving...' : 'Save Note'}
                  </button>
                </div>

                <div className="topic-assignment">
                  <h4>Assign Topics</h4>
                  <div className="topic-selector">
                    <select
                      multiple
                      value={selectedTopics}
                      onChange={(e) => {
                        const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                        setSelectedTopics(selectedOptions);
                      }}
                      className="topic-dropdown"
                    >
                      {availableTopics.map(topic => (
                        <option key={topic._id} value={topic._id}>
                          {topic.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleAssignTopics}
                      disabled={isSaving || selectedTopics.length === 0}
                      className="assign-button"
                    >
                      {isSaving ? 'Assigning...' : 'Assign Topics'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'topics' && (
          <div className="topics-section">
            <h3>Topics Associated with This Passage</h3>
            {topics.length === 0 ? (
              <p>No topics have been associated with this passage yet.</p>
            ) : (
              <div className="topics-grid">
                {topics.map(topic => (
                  <div key={topic._id} className="topic-card" onClick={() => handleTopicClick(topic._id)}>
                    <div className="topic-header">
                      <span className="topic-name">{topic.name}</span>
                      {topic.isPublic ? null : <span className="private-badge">Private</span>}
                    </div>
                    {topic.description && (
                      <p className="topic-description">{topic.description.substring(0, 100)}{topic.description.length > 100 ? '...' : ''}</p>
                    )}
                    <div className="topic-meta">
                      <span className="topic-owner">Created by: {typeof topic.createdBy === 'string' ? topic.createdBy : topic.createdBy?.username}</span>
                      {topic.passages && (
                        <span className="topic-passage-count">{topic.passages.length} passages</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="users-section">
            <h3>Users Who Saved This Passage</h3>
            {usersWhoSaved && usersWhoSaved.total === 0 ? (
              <p>No other users have saved this passage yet.</p>
            ) : (
              <div className="users-list">
                {usersWhoSaved?.results.map(userData => (
                  <div key={userData.user._id} className="user-card">
                    <div className="user-header" onClick={() => handleUserClick(userData.user._id)}>
                      <img 
                        src={userData.user.profilePicture || '/default-profile.png'}
                        alt={userData.user.username}
                        className="user-avatar"
                      />
                      <div className="user-info">
                        <span className="user-name">{userData.user.name || userData.user.username}</span>
                        <span className="saved-date">Saved on: {new Date(userData.savedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="user-topics">
                      <strong>Their Topics:</strong>
                      {userData.topics.length === 0 ? (
                        <span>No topics assigned</span>
                      ) : (
                        <div className="topic-tags">
                          {userData.topics.map(topic => (
                            <span key={topic._id} className="topic-tag">
                              {topic.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {userData.notes && (
                      <div className="user-notes">
                        <strong>Their Notes:</strong>
                        <p>{userData.notes}</p>
                      </div>
                    )}
                    {userData.isFavorite && (
                      <div className="favorite-badge">⭐ Favorite</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PassageView;