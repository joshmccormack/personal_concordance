import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import PassageHighlight from '../components/PassageHighlight';
import { Passage, Topic } from '../types/index';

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
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('');

  useEffect(() => {
    const fetchPassage = async () => {
      try {
        setLoading(true);
        const response = await api.getPassage(passageId || '');
        if (response.success && response.data) {
          setPassage(response.data);
          setNotes(response.data.notes || '');
          setHighlightColor(response.data.highlightColor || 'yellow');
          setIsFavorite(response.data.isFavorite || false);
         
          // Fetch user's topics
          if (user?.id) {
            const topicsResponse = await api.getUserTopics(user.id);
            if (topicsResponse.success && topicsResponse.data) {
              setTopics(topicsResponse.data.results || []);
            }
          }
        }
      } catch (err) {
        setError('Failed to load passage');
        console.error('Error fetching passage:', err);
      } finally {
        setLoading(false);
      }
    };

    if (passageId) {
      fetchPassage();
    }
  }, [passageId, user?.id]);

  const handleSave = async () => {
    try {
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

  if (loading) return <div className="loading">Loading passage...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!passage) return <div className="error">Passage not found</div>;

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
        <PassageHighlight
          passage={passage}
          onHighlightSave={(text, color) => {
            setHighlightColor(color);
          }}
        />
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
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add your notes about this passage..."
        />
      </div>

      <div className="passage-topics">
        <h3>Assign to Topic</h3>
        <select 
          value={selectedTopic}
          onChange={(e) => setSelectedTopic(e.target.value)}
        >
          <option value="">Select a topic</option>
          {topics.map(topic => (
            <option key={topic._id} value={topic._id}>{topic.name}</option>
          ))}
        </select>
      </div>

      <div className="passage-actions">
        <button onClick={handleSave} className="save-button">Save Changes</button>
        <button onClick={handleDelete} className="delete-button">Delete Passage</button>
      </div>
    </div>
  );
};

export default PassageView;