import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Header from './Header';
import Dashboard from './Dashboard';
import PassageViewer from './PassageViewer';
import TopicManager from './TopicManager';
import UserProfile from './UserProfile';
import Search from './Search';
import Login from './Login';
import Register from './Register';
import '../styles.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        const response = await axios.get('/api/auth/check', { withCredentials: true });
        setUser(response.data.user);
      } catch (error) {
        console.error('Auth check failed:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const addNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (loading) {
    return (
      <div className="flex justify-center align-center" style={{ height: '100vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Header user={user} setUser={setUser} />

        {/* Notifications */}
        <div className="notification-container">
          {notifications.map(notification => (
            <div key={notification.id} className={`notification notification-${notification.type}`}>
              {notification.message}
              <button 
                className="notification-close"
                onClick={() => removeNotification(notification.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="container">
          <Routes>
            <Route 
              path="/"
              element={user ? <Dashboard user={user} /> : <Navigate to="/login" />}
            />
            <Route 
              path="/dashboard"
              element={user ? <Dashboard user={user} /> : <Navigate to="/login" />}
            />
            <Route 
              path="/passages/:id"
              element={user ? <PassageViewer user={user} addNotification={addNotification} /> : <Navigate to="/login" />}
            />
            <Route 
              path="/topics"
              element={user ? <TopicManager user={user} addNotification={addNotification} /> : <Navigate to="/login" />}
            />
            <Route 
              path="/profile/:username?"
              element={user ? <UserProfile user={user} addNotification={addNotification} /> : <Navigate to="/login" />}
            />
            <Route 
              path="/search"
              element={user ? <Search user={user} /> : <Navigate to="/login" />}
            />
            <Route 
              path="/login"
              element={<Login setUser={setUser} addNotification={addNotification} />}
            />
            <Route 
              path="/register"
              element={<Register setUser={setUser} addNotification={addNotification} />}
            />
            <Route path="*" element={<Navigate to={user ? "/" : "/login"} />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;