import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Passage, Topic } from '../types/index';
import TopicPicker from '../components/TopicPicker';
import './PassageView.css';

const PassageView: React.FC = () => {
  const { passageId } = useParams<{ passageId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [passage, setPassage] = useState<Passage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState('');
  const [highlightColor, setHighlightColor] = useState('yellow');
  const [isFavorite, setIsFavorite] = useState(false);
  const [assignedTopics, setAssignedTopics] = useState<Topic[]>([]);
  const [showTopicPicker, setShowTopicPicker] = useState(false);
  const [savingTopics, setSavingTopics] = useState(false);

  useEffect(() => {
    const fetchPassage = async () => {
      try {
        setLoading(true);
        console.log('Fetching passage:', passageId);
        const response = await api.getPassage(passageId || '');
        console.log('Passage response:', response);
        
        if (response.success && response.data) {
          console.log('Passage data:', response.data);
          setPassage(response.data);
          setNotes(response.data.notes || '');
          setHighlightColor(response.data.highlightColor || 'yellow');
          setIsFavorite(response.data.isFavorite || false);
          
          // Load assigned topics if available
          const passageData = response.data as any;
          if (passageData.userTopics && Array.isArray(passageData.userTopics)) {
            setAssignedTopics(passageData.userTopics);
          } else if (passageData.topics && Array.isArray(passageData.topics)) {
            setAssignedTopics(passageData.topics);
          }
        } else {
          console.error('Failed to load passage:', response.error);
          setError(response.error || 'Failed to load passage');
        }
      } catch (err: any) {
        console.error('Error fetching passage:', err);
        setError(err.message || 'Failed to load passage');
      } finally {
        setLoading(false);
      }
    };

    if (passageId) {
      fetchPassage();
    }
  }, [passageId]);

  const handleSave = async () => {
    try {
      // Update passage details
      await api.updateUserPassage(passageId || '', {
        notes,
        highlightColor,
        isFavorite
      });
      
      alert('Passage updated successfully!');
    } catch (err) {
      console.error('Error saving passage:', err);
      alert('Failed to save passage');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this passage?')) {
      try {
        await api.deleteUserPassage(passageId || '');
        navigate('/dashboard');
      } catch (err) {
        console.error('Error deleting passage:', err);
        alert('Failed to delete passage');
      }
    }
  };

  const handleAddTopics = async (topicIds: string[]) => {
    if (!passageId || topicIds.length === 0) return;
    
    setSavingTopics(true);
    try {
      // Assign topics to the passage
      const response = await api.assignTopicsToPassage(passageId, topicIds);
      
      if (response.success && response.data) {
        // Update local state with new topics
        const userPassageData = response.data.userPassage;
        if (userPassageData && userPassageData.topics) {
          const newTopics = userPassageData.topics.map((t: any) => t.topic);
          setAssignedTopics(newTopics);
        }
      }
    } catch (err) {
      console.error('Error adding topics:', err);
      alert('Failed to add topics to passage');
    } finally {
      setSavingTopics(false);
    }
  };

  const handleRemoveTopic = async (topicId: string) => {
    // For now, just update local state
    // A full implementation would require a DELETE endpoint
    setAssignedTopics(prev => prev.filter(t => (t._id || t.id) !== topicId));
  };

  if (loading) return (
    <div className="passage-view-container">
      <div className="loading-state">
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📖</div>
        Loading passage...
      </div>
    </div>
  );
  
  if (error) return (
    <div className="passage-view-container">
      <div className="error-state">
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠️</div>
        <h3>Error Loading Passage</h3>
        <p>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="btn btn-primary"
          style={{ marginTop: '1rem' }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
  
  if (!passage) return (
    <div className="passage-view-container">
      <div className="error-state">
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔍</div>
        <h3>Passage Not Found</h3>
        <p>The passage you're looking for doesn't exist or has been deleted.</p>
      </div>
    </div>
  );

  return (
    <div className="passage-view-container">
      <div className="passage-header">
        <h2>{passage.reference}</h2>
        <div className="passage-actions">
          <button 
            onClick={() => setIsFavorite(!isFavorite)}
            className={`favorite-button ${isFavorite ? 'favorited' : ''}`}
          >
            {isFavorite ? '★' : '☆'}
          </button>
        </div>
      </div>

      <div className="passage-content">
        <div className="passage-text-display">
          {passage.text}
        </div>
      </div>

      <div className="passage-meta">
        <p><strong>Version:</strong> {passage.version}</p>
        <p><strong>Language:</strong> {passage.language}</p>
        {passage.book && <p><strong>Book:</strong> {passage.book}</p>}
        {passage.chapter && <p><strong>Chapter:</strong> {passage.chapter}</p>}
      </div>

      <div className="passage-notes">
        <h3>Notes</h3>
        <textarea
          className="notes-textarea"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add your notes about this passage..."
        />
      </div>

      <div className="passage-topics">
        <h3>Categories</h3>
        
        {/* Currently assigned topics */}
        {assignedTopics.length > 0 && (
          <div className="assigned-topics">
            <span className="topics-label">Assigned:</span>
            <div className="topic-tags">
              {assignedTopics.map(topic => (
                <span 
                  key={topic._id || topic.id} 
                  className="topic-tag"
                  style={{ backgroundColor: topic.color || '#4285F4' }}
                >
                  {topic.name}
                  <button 
                    className="remove-topic-btn"
                    onClick={() => handleRemoveTopic(topic._id || topic.id || '')}
                    title="Remove topic"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
        
        {/* Add topics button */}
        <button 
          className="btn btn-secondary"
          onClick={() => setShowTopicPicker(true)}
          disabled={savingTopics}
          style={{ marginTop: '1rem' }}
        >
          {savingTopics ? 'Saving...' : '+ Add to Categories'}
        </button>
      </div>

      <div className="passage-actions-bar">
        <button onClick={handleDelete} className="delete-button">Delete Passage</button>
        <button onClick={handleSave} className="save-button">Save Changes</button>
      </div>

      {/* Topic Picker Modal */}
      <TopicPicker
        isOpen={showTopicPicker}
        onClose={() => setShowTopicPicker(false)}
        onSave={handleAddTopics}
        passageReference={passage.reference}
      />
    </div>
  );
};

export default PassageView;
