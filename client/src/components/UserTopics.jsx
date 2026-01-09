import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Link } from 'react-router-dom';
import ExportData from './ExportData';

const UserTopics = () => {
  const { user } = useAuth();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTopic, setNewTopic] = useState({ name: '', description: '', isShared: false, isPublic: false });
  const [sharedTopics, setSharedTopics] = useState([]);
  const [showShared, setShowShared] = useState(false);
  
  // Accessibility: Focus management
  const formRef = React.useRef(null);

  useEffect(() => {
    if (user) {
      fetchUserTopics();
    }
  }, [user]);
  
  // Accessibility: Auto-focus on form when it mounts
  React.useEffect(() => {
    if (formRef.current) {
      formRef.current.focus();
    }
  }, []);

  const fetchUserTopics = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${user.id}/topics`);
      setTopics(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch topics');
      setLoading(false);
    }
  };

  const fetchSharedTopics = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${user.id}/shared-topics`);
      setSharedTopics(response.data);
      setShowShared(true);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch shared topics');
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewTopic(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/users/${user.id}/topics`, newTopic);
      setNewTopic({ name: '', description: '', isShared: false, isPublic: false });
      fetchUserTopics();
    } catch (err) {
      setError('Failed to create topic');
    }
  };

  const handleDelete = async (topicId) => {
    try {
      await api.delete(`/users/${user.id}/topics/${topicId}`);
      fetchUserTopics();
    } catch (err) {
      setError('Failed to delete topic');
    }
  };

  const handleCopyTopic = async (topicId) => {
    try {
      await api.post(`/users/${user.id}/topics/${topicId}/copy`, { copyPassages: true });
      fetchUserTopics();
    } catch (err) {
      setError('Failed to copy topic');
    }
  };

  const toggleSharing = async (topicId, isShared) => {
    try {
      await api.patch(`/users/${user.id}/topics/${topicId}/sharing`, { isShared: !isShared });
      fetchUserTopics();
    } catch (err) {
      setError('Failed to update sharing status');
    }
  };

  if (loading) return <div className="loading">Loading topics...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="user-topics-container">
      <h2>My Topics</h2>
      
      <div className="topic-form" ref={formRef} tabIndex="-1">
        <h3 id="create-topic-heading">Create New Topic</h3>
        <form onSubmit={handleSubmit} aria-labelledby="create-topic-heading">
          <div className="form-group">
            <label htmlFor="topic-name">Topic Name:</label>
            <input
              id="topic-name"
              type="text"
              name="name"
              value={newTopic.name}
              onChange={handleInputChange}
              required
              aria-required="true"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="topic-description">Description:</label>
            <textarea
              id="topic-description"
              name="description"
              value={newTopic.description}
              onChange={handleInputChange}
              aria-label="Topic description"
            />
          </div>
          
          <div className="form-group">
            <label>
              <input 
                type="checkbox" 
                name="isShared" 
                checked={newTopic.isShared} 
                onChange={handleInputChange}
              />
              Share with others
            </label>
          </div>
          
          <div className="form-group">
            <label>
              <input 
                type="checkbox" 
                name="isPublic" 
                checked={newTopic.isPublic} 
                onChange={handleInputChange}
              />
              Make public
            </label>
          </div>
          
          <button type="submit" className="btn-primary" disabled={loading}>Create Topic</button>
        </form>
      </div>

      <div className="topics-list">
        {topics.length > 0 ? (
          <ul>
            {topics.map(topic => (
              <li key={topic.id} className="topic-item">
                <div className="topic-header">
                  <Link to={`/topics/${topic.id}`} className="topic-link">
                    <h3>{topic.topic?.name || 'Untitled Topic'}</h3>
                  </Link>
                  <div className="topic-actions">
                    <span className={`sharing-status ${topic.isShared ? 'shared' : 'private'}`}>
                      {topic.isShared ? 'Shared' : 'Private'}
                    </span>
                    <button 
                      onClick={() => toggleSharing(topic.topicId, topic.isShared)} 
                      className="btn-small"
                    >
                      {topic.isShared ? 'Make Private' : 'Share'}
                    </button>
                    <button 
                      onClick={() => handleDelete(topic.topicId)} 
                      className="btn-danger btn-small"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="topic-description">{topic.topic?.description}</p>
                <div className="topic-meta">
                  <span>Passages: {topic.passageCount || 0}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>No topics found. Create your first topic!</p>
        )}
      </div>

      <div className="shared-topics-section">
        <button onClick={fetchSharedTopics} className="btn-secondary">
          {showShared ? 'Hide Shared Topics' : 'View Shared Topics'}
        </button>

        {showShared && sharedTopics.length > 0 && (
          <div className="shared-topics-list">
            <h3>Shared Topics from Others</h3>
            <ul>
              {sharedTopics.map(sharedTopic => (
                <li key={sharedTopic.id} className="shared-topic-item">
                  <div className="shared-topic-header">
                    <h4>{sharedTopic.topic?.name}</h4>
                    <span className="shared-by">Shared by: {sharedTopic.user?.username}</span>
                  </div>
                  <p className="shared-topic-description">{sharedTopic.topic?.description}</p>
                  <button 
                    onClick={() => handleCopyTopic(sharedTopic.topicId)} 
                    className="btn-primary btn-small"
                  >
                    Copy to My Topics
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      <div className="export-section">
        <ExportData userId={user.id} />
      </div>
    </div>
  );
};

export default UserTopics;