import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Passage, Topic, SearchResults, UserPassage } from '../types/index';
import api from '../services/api';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [recentPassages, setRecentPassages] = useState<SearchResults<UserPassage> | null>(null);
  const [recentTopics, setRecentTopics] = useState<SearchResults<Topic> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!user?.id) throw new Error('User not authenticated');
        
        // Fetch recent passages
        const passagesResponse = await api.getUserPassages(user.id, 1, 6);
        
        // Fetch recent topics
        const topicsResponse = await api.getUserTopics(user.id, 1, 6);
        
         if (passagesResponse.success && passagesResponse.data) {
          // Transform server response to match client expectations
          setRecentPassages({
            results: passagesResponse.data.data || passagesResponse.data.userPassages || [],
            total: passagesResponse.data.pagination?.total || passagesResponse.data.userPassages?.length || 0,
            totalPages: passagesResponse.data.pagination?.pages || passagesResponse.data.totalPages || 0,
            currentPage: passagesResponse.data.pagination?.page || passagesResponse.data.currentPage || 1
          });
        }
        
         if (topicsResponse.success && topicsResponse.data) {
          // Transform server response to match client expectations
          setRecentTopics({
            results: topicsResponse.data.data || topicsResponse.data.topics || [],
            total: topicsResponse.data.pagination?.total || topicsResponse.data.topics?.length || 0,
            totalPages: topicsResponse.data.pagination?.pages || topicsResponse.data.totalPages || 0,
            currentPage: topicsResponse.data.pagination?.page || topicsResponse.data.currentPage || 1
          });
        }
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.id) {
      fetchDashboardData();
    }
  }, [user?.id]);

  if (loading) {
    return (
      <div className="dashboard loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard error">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome to Your Personal Concordance</h1>
        <p className="dashboard-subtitle">
          {user?.name ? `Hello, ${user.name}!` : `Hello, ${user?.username}!`}
        </p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-value">{recentPassages?.total || 0}</div>
          <div className="stat-label">Saved Passages</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{recentTopics?.total || 0}</div>
          <div className="stat-label">Your Topics</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">0</div>
          <div className="stat-label">Shared Items</div>
        </div>
      </div>

      <div className="dashboard-sections">
        <section className="dashboard-section">
          <div className="section-header">
            <h2>Recent Passages</h2>
            <Link to="/search?type=passages" className="view-all">View All</Link>
          </div>
          
          {recentPassages && recentPassages.total === 0 ? (
            <div className="empty-state">
              <p>You haven't saved any passages yet.</p>
              <Link to="/upload" className="upload-button">Upload Bible Text</Link>
            </div>
          ) : (
            <div className="passages-grid">
              {recentPassages?.results.map(userPassage => {
                const passage = userPassage.passage;
                return (
                  <Link 
                    key={passage.id} 
                    to={`/passages/${passage.id}`} 
                    className="passage-card"
                  >
                    <div className="passage-reference">{passage.reference}</div>
                    <div className="passage-text">{passage.text.substring(0, 100)}...</div>
                    <div className="passage-meta">
                      <span className="passage-version">{passage.version}</span>
                      <span className="passage-date">
                        {userPassage.savedAt ? new Date(userPassage.savedAt).toLocaleDateString() : 'Unknown'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <h2>Your Topics</h2>
            <Link to="/search?type=topics" className="view-all">View All</Link>
          </div>
          
          {recentTopics && recentTopics.total === 0 ? (
            <div className="empty-state">
              <p>You haven't created any topics yet.</p>
              <p>Create topics to organize your Bible study.</p>
            </div>
          ) : (
            <div className="topics-grid">
               {recentTopics?.results.map(topic => (
                 <Link 
                   key={topic.id} 
                   to={`/topic/${topic.id}`} 
                   className="topic-card"
                 >
                  <div className="topic-name">{topic.name}</div>
                  {topic.description && (
                    <div className="topic-description">{topic.description.substring(0, 80)}...</div>
                  )}
                  <div className="topic-meta">
                    <span className="topic-count">{topic.passages?.length || 0} passages</span>
                    {topic.isPublic ? null : <span className="private-badge">Private</span>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/upload" className="action-card upload-action">
            <div className="action-icon">📁</div>
            <div className="action-label">Upload Bible Text</div>
          </Link>
          <Link to="/search" className="action-card search-action">
            <div className="action-icon">🔍</div>
            <div className="action-label">Search Passages</div>
          </Link>
          <Link to="/topics/new" className="action-card topic-action">
            <div className="action-icon">🏷️</div>
            <div className="action-label">Create Topic</div>
          </Link>
          <Link to="/profile" className="action-card profile-action">
            <div className="action-icon">👤</div>
            <div className="action-label">Your Profile</div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;