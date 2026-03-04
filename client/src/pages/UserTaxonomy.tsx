import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Topic } from '../types/index';
import api from '../services/api';

const UserTaxonomy = () => {
  const { userId } = useParams();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserTopics = async () => {
      try {
        const response = await api.getUserTopics(userId || '');
        if (response.success && response.data) {
          setTopics(response.data.results || []);
        } else {
          setError(response.error || 'Failed to fetch user topics');
        }
      } catch (err) {
        setError('Network error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchUserTopics();
  }, [userId]);

  if (loading) return <div className="loading">Loading user taxonomy...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="user-taxonomy-container">
      <h1 className="user-taxonomy-title">
        {userId ? 'User Taxonomy' : 'My Taxonomy'}
      </h1>
      
      <div className="topics-list">
        {topics.length === 0 ? (
          <div className="no-topics">
            No topics available
          </div>
        ) : (
          topics.map(topic => (
            <div key={topic.id} className="topic-card">
              <h2 className="topic-card-title">{topic.name}</h2>
              {topic.description && (
                <p className="topic-card-description">{topic.description}</p>
              )}
              <div className="topic-card-info">
                <span className="topic-passage-count">
                  {topic.passages?.length || 0} passages
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UserTaxonomy;