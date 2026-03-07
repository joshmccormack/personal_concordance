import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Topic } from '../types/index';
import './TopicPicker.css';

interface TopicPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (topicIds: string[]) => void;
  passageReference: string;
}

const TopicPicker: React.FC<TopicPickerProps> = ({
  isOpen,
  onClose,
  onSave,
  passageReference
}) => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicDescription, setNewTopicDescription] = useState('');
  const [creating, setCreating] = useState(false);

  // Load topics when modal opens
  useEffect(() => {
    if (isOpen) {
      loadTopics();
    }
  }, [isOpen]);

  const loadTopics = async () => {
    setLoading(true);
    try {
      const response = await api.getUserTopics(''); // Empty string gets current user
      console.log('DEBUG loadTopics - full response:', response);
      console.log('DEBUG loadTopics - response.data:', response.data);
      if (response.success && response.data) {
        // Handle different response structures
        let topicsList = [];
        if (response.data.results) {
          topicsList = response.data.results;
        } else if (response.data.topics) {
          topicsList = response.data.topics;
        } else if (response.data.data) {
          topicsList = response.data.data;
        } else if (Array.isArray(response.data)) {
          topicsList = response.data;
        }
        
        // Extract topic objects from userTopic relationships
        const extractedTopics = topicsList.map((item: any) => item.topic || item);
        console.log('DEBUG loadTopics - extracted topics:', extractedTopics);
        setTopics(extractedTopics);
      }
    } catch (err) {
      console.error('Failed to load topics:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTopic = (topicId: string) => {
    setSelectedTopicIds(prev => 
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };

  const handleSave = () => {
    onSave(selectedTopicIds);
    setSelectedTopicIds([]);
    onClose();
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;

    setCreating(true);
    try {
      console.log('DEBUG handleCreateTopic - creating topic with name:', newTopicName.trim());
      const response = await api.createTopic({
        name: newTopicName.trim(),
        description: newTopicDescription.trim() || undefined,
        isPublic: false
      });
      
      console.log('DEBUG handleCreateTopic - full response:', response);
      console.log('DEBUG handleCreateTopic - response.data:', response.data);
      
      if (response.success && response.data) {
        const newTopic = response.data;
        console.log('DEBUG handleCreateTopic - newTopic:', newTopic);
        console.log('DEBUG handleCreateTopic - newTopic._id:', newTopic._id);
        console.log('DEBUG handleCreateTopic - newTopic.id:', newTopic.id);
        
        setTopics(prev => [...prev, newTopic]);
        setSelectedTopicIds(prev => [...prev, newTopic._id || newTopic.id!]);
        setNewTopicName('');
        setNewTopicDescription('');
        setShowCreateForm(false);
        console.log('DEBUG handleCreateTopic - topic added successfully');
      } else {
        console.error('DEBUG handleCreateTopic - response.success was false or no data:', response);
        alert('Failed to create topic. Please try again.');
      }
    } catch (err) {
      console.error('Failed to create topic:', err);
      alert('Failed to create topic. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const filteredTopics = topics.filter(topic =>
    topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (topic.description && topic.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (!isOpen) return null;

  return (
    <div className="topic-picker-overlay" onClick={onClose}>
      <div className="topic-picker-modal" onClick={e => e.stopPropagation()}>
        <div className="topic-picker-header">
          <h3>Categorize Passage</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="topic-picker-reference">
          <strong>{passageReference}</strong>
        </div>

        {selectedTopicIds.length > 0 && (
          <div className="selected-topics">
            <span className="label">Selected:</span>
            <div className="selected-tags">
              {selectedTopicIds.map(id => {
                const topic = topics.find(t => (t.id || t._id) === id);
                if (!topic) return null;
                return (
                  <span 
                    key={id} 
                    className="topic-tag"
                    style={{ backgroundColor: topic.color || '#4285F4' }}
                  >
                    {topic.name}
                    <button 
                      className="remove-btn"
                      onClick={() => toggleTopic(id)}
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="topic-picker-search">
          <input
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="topic-picker-content">
          {loading ? (
            <div className="loading">Loading topics...</div>
          ) : filteredTopics.length === 0 ? (
            <div className="no-topics">
              {searchQuery ? 'No topics match your search.' : 'No topics yet. Create your first topic!'}
            </div>
          ) : (
            <div className="topic-list">
              {filteredTopics.map(topic => {
                const topicId = topic._id || topic.id;
                if (!topicId) return null;
                return (
                  <label key={topicId} className="topic-item">
                    <input
                      type="checkbox"
                      checked={selectedTopicIds.includes(topicId)}
                      onChange={() => toggleTopic(topicId)}
                    />
                    <span 
                      className="topic-color-dot"
                      style={{ backgroundColor: topic.color || '#4285F4' }}
                    />
                    <span className="topic-name">{topic.name}</span>
                    {topic.description && (
                      <span className="topic-description">{topic.description}</span>
                    )}
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {showCreateForm ? (
          <form className="create-topic-form" onSubmit={handleCreateTopic}>
            <h4>Create New Topic</h4>
            <input
              type="text"
              placeholder="Topic name"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              autoFocus
              required
            />
            <textarea
              placeholder="Description (optional)"
              value={newTopicDescription}
              onChange={(e) => setNewTopicDescription(e.target.value)}
              rows={2}
            />
            <div className="form-actions">
              <button 
                type="button" 
                className="btn-secondary"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn-primary"
                disabled={creating || !newTopicName.trim()}
              >
                {creating ? 'Creating...' : 'Create Topic'}
              </button>
            </div>
          </form>
        ) : (
          <div className="topic-picker-actions">
            <button 
              className="btn-create-topic"
              onClick={() => setShowCreateForm(true)}
            >
              + Create New Topic
            </button>
            <div className="save-actions">
              <button className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleSave}
                disabled={loading}
              >
                Save Passage
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicPicker;