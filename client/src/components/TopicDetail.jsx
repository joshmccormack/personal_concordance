import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ExportData from './ExportData';

const TopicDetail = () => {
  const { topicId } = useParams();
  const { user } = useAuth();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [passages, setPassages] = useState([]);
  const [otherUsers, setOtherUsers] = useState([]);
  
  // Accessibility: Focus management
  const mainContentRef = React.useRef(null);

  useEffect(() => {
    if (user && topicId) {
      fetchTopicDetails();
    }
  }, [user, topicId]);
  
  // Accessibility: Auto-focus on main content when loaded
  React.useEffect(() => {
    if (mainContentRef.current && !loading) {
      mainContentRef.current.focus();
    }
  }, [loading]);

  const fetchTopicDetails = async () => {
    try {
      setLoading(true);
      
      // Get topic details
      const topicResponse = await api.get(`/users/${user.id}/topics/${topicId}`);
      setTopic(topicResponse.data);
      
      // Get passages for this topic
      const passagesResponse = await api.get(`/topics/${topicId}/passages`);
      setPassages(passagesResponse.data);
      
      // Get other users who have this topic
      const usersResponse = await api.get(`/topics/${topicId}/users`);
      setOtherUsers(usersResponse.data);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch topic details');
      setLoading(false);
    }
  };

  const handleSavePassage = async (passageId) => {
    try {
      await api.post(`/users/${user.id}/passages`, {
        passageId,
        topicId,
        notes: '',
        highlightColor: '#ffff00',
        isFavorite: true
      });
      fetchTopicDetails();
    } catch (err) {
      setError('Failed to save passage');
    }
  };

  const handleAddTopicToMyConcordance = async () => {
    try {
      await api.post(`/users/${user.id}/topics/${topicId}/copy`, { 
        copyPassages: true 
      });
      // Redirect to user's topics or show success message
    } catch (err) {
      setError('Failed to add topic to your concordance');
    }
  };

  if (loading) return <div className="loading">Loading topic details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!topic) return <div className="error">Topic not found</div>;

  return (
    <div className="topic-detail-container">
      <div className="topic-header" ref={mainContentRef} tabIndex="-1">
        <h2 id="topic-title">{topic.topic?.name || 'Untitled Topic'}</h2>
        <p className="topic-description">{topic.topic?.description}</p>
        <div className="topic-meta" aria-label="Topic metadata">
          <span>Created by: {topic.user?.username || 'Unknown'}</span>
          <span>Sharing: {topic.isShared ? 'Shared' : 'Private'}</span>
          <span>Public: {topic.isPublic ? 'Yes' : 'No'}</span>
        </div>
        
        {topic.user?.id !== user.id && (
          <button
            onClick={handleAddTopicToMyConcordance}
            className="btn-primary"
          >
            Add This Topic to My Concordance
          </button>
        )}
      </div>
      
      <div className="export-section">
        <ExportData
          userId={user.id}
          topicId={topicId}
          isSharedTopic={topic.user?.id !== user.id}
        />
      </div>

      <div className="topic-content">
        <div className="passages-section">
          <h3>Passages in This Topic</h3>
          {passages.length > 0 ? (
            <ul className="passages-list">
              {passages.map(passage => (
                <li key={passage.id} className="passage-item">
                  <div className="passage-header">
                    <Link to={`/passages/${passage.id}`} className="passage-link">
                      <h4>{passage.reference}</h4>
                    </Link>
                    <span className="passage-version">{passage.version}</span>
                  </div>
                  <div className="passage-text" dangerouslySetInnerHTML={{ __html: passage.text }}></div>
                  
                  {passage.notes && (
                    <div className="passage-notes">
                      <strong>Notes:</strong> {passage.notes}
                    </div>
                  )}
                  
                  {passage.user && passage.user.id !== user.id && (
                    <div className="passage-attribution">
                      Saved by: <Link to={`/users/${passage.user.id}`}>{passage.user.username}</Link>
                    </div>
                  )}
                  
                  {passage.user && passage.user.id !== user.id && (
                    <button 
                      onClick={() => handleSavePassage(passage.id)} 
                      className="btn-secondary btn-small"
                    >
                      Save This Passage
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>No passages found in this topic.</p>
          )}
        </div>

        <div className="other-users-section">
          <h3>Other Users with This Topic</h3>
          {otherUsers.length > 0 ? (
            <ul className="users-list">
              {otherUsers.map(otherUser => (
                <li key={otherUser.id} className="user-item">
                  <Link to={`/users/${otherUser.id}/concordance`} className="user-link">
                    <div className="user-info">
                      <span className="user-username">{otherUser.username}</span>
                      <span className="user-passage-count">
                        {otherUser.passageCount} passages in this topic
                      </span>
                    </div>
                  </Link>
                  <Link to={`/users/${otherUser.id}/concordance`} className="btn-primary btn-small">
                    View Their Concordance
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No other users have this topic.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopicDetail;