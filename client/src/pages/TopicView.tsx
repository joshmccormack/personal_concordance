import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Topic } from '../types/index';
import api from '../services/api';

const TopicView = () => {
  const { topicId } = useParams();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopic = async () => {
      if (!topicId) return;
      
      try {
        const response = await api.getTopicById(topicId);
        if (response.success && response.data) {
          setTopic(response.data);
        } else {
          setError(response.error || 'Failed to fetch topic');
        }
      } catch (err) {
        setError('Network error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchTopic();
  }, [topicId]);

  if (loading) return <div className="loading">Loading topic...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!topic) return <div className="error">Topic not found</div>;

  return (
    <div className="topic-view-container">
      <h1 className="topic-view-title">{topic.name}</h1>
      {topic.description && (
        <p className="topic-view-description">{topic.description}</p>
      )}
      
      {/* Add topic details and passages here */}
      <div className="topic-content">
        <h2>Topic Content</h2>
        {/* Implement passage display and management */}
      </div>
    </div>
  );
};

export default TopicView;