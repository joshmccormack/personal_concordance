import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Topic } from '../types/index';
import api from '../services/api';

const TopicView = () => {
  const { topicId } = useParams();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [passages, setPassages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopic = async () => {
      if (!topicId) return;
      
      try {
        const topicResponse = await api.getTopicById(topicId);
        if (topicResponse.success && topicResponse.data) {
          setTopic(topicResponse.data);
        } else {
          setError(topicResponse.error || 'Failed to fetch topic');
        }

        const passagesResponse = await api.getTopicPassages(topicId);
        if (passagesResponse.success && passagesResponse.data) {
          setPassages(passagesResponse.data);
        } else {
          setError(passagesResponse.error || 'Failed to fetch passages');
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
        {passages.length === 0 ? (
          <div className="empty-state">
            <p>This topic has no passages yet.</p>
          </div>
        ) : (
          <div className="passages-grid">
            {passages.map((userPassage) => (
              <div key={userPassage.id} className="passage-card">
                <div className="passage-reference">{userPassage.passage.reference}</div>
                <div className="passage-text">{userPassage.passage.text.substring(0, 100)}...</div>
                <div className="passage-meta">
                  <span className="passage-version">{userPassage.passage.version}</span>
                  <span className="passage-date">
                    {new Date(userPassage.savedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicView;