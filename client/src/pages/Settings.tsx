import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<{
    darkMode: boolean;
    defaultBibleVersion: string;
    notificationsEnabled: boolean;
    emailNotifications: boolean;
    passageSharedNotifications: boolean;
    topicCopiedNotifications: boolean;
  }>({
    darkMode: false,
    defaultBibleVersion: 'ESV',
    notificationsEnabled: true,
    emailNotifications: true,
    passageSharedNotifications: true,
    topicCopiedNotifications: true
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        if (!user?.id) return;
        
        setLoading(true);
        const response = await api.getUserSettings(user.id);
        setSettings(response.data || settings); // Fallback to default settings
      } catch (err) {
        setError('Failed to load settings');
        console.error('Error fetching settings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user?.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (!user?.id) return;
      
      await api.updateUserSettings(user.id, {
        darkMode: settings.darkMode,
        defaultBibleVersion: settings.defaultBibleVersion,
        notificationsEnabled: settings.notificationsEnabled,
        emailNotifications: settings.emailNotifications,
        passageSharedNotifications: settings.passageSharedNotifications,
        topicCopiedNotifications: settings.topicCopiedNotifications,
        privacySettings: {
          sharePassages: true,
          shareTopics: true,
          shareProfile: true
        },
        notificationSettings: {
          emailNotifications: settings.emailNotifications,
          passageShared: settings.passageSharedNotifications,
          topicCopied: settings.topicCopiedNotifications
        },
        displaySettings: {
          theme: settings.darkMode ? 'dark' : 'light',
          fontSize: 'medium',
          language: 'en'
        }
      });
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to save settings');
      console.error('Error saving settings:', err);
    }
  };

  if (loading) return <div className="loading">Loading settings...</div>;

  return (
    <div className="settings-container">
      <h2>Account Settings</h2>
      
      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}

      <form onSubmit={handleSubmit} className="settings-form">
        <div className="settings-section">
          <h3>Display Preferences</h3>
          
          <div className="form-group">
            <label htmlFor="darkMode">
              <input
                type="checkbox"
                id="darkMode"
                name="darkMode"
                checked={settings.darkMode}
                onChange={handleChange}
              />
              Dark Mode
            </label>
          </div>

          <div className="form-group">
            <label htmlFor="defaultBibleVersion">Default Bible Version:</label>
            <select
              id="defaultBibleVersion"
              name="defaultBibleVersion"
              value={settings.defaultBibleVersion}
              onChange={handleChange}
            >
              <option value="ESV">ESV</option>
              <option value="NIV">NIV</option>
              <option value="KJV">KJV</option>
              <option value="NASB">NASB</option>
            </select>
          </div>
        </div>

        <div className="settings-section">
          <h3>Notification Settings</h3>
          
          <div className="form-group">
            <label htmlFor="notificationsEnabled">
              <input
                type="checkbox"
                id="notificationsEnabled"
                name="notificationsEnabled"
                checked={settings.notificationsEnabled}
                onChange={handleChange}
              />
              Enable Notifications
            </label>
          </div>

          {settings.notificationsEnabled && (
            <>
              <div className="form-group">
                <label htmlFor="emailNotifications">
                  <input
                    type="checkbox"
                    id="emailNotifications"
                    name="emailNotifications"
                    checked={settings.emailNotifications}
                    onChange={handleChange}
                  />
                  Email Notifications
                </label>
              </div>

              <div className="form-group">
                <label htmlFor="passageSharedNotifications">
                  <input
                    type="checkbox"
                    id="passageSharedNotifications"
                    name="passageSharedNotifications"
                    checked={settings.passageSharedNotifications}
                    onChange={handleChange}
                  />
                  Passage Shared Notifications
                </label>
              </div>

              <div className="form-group">
                <label htmlFor="topicCopiedNotifications">
                  <input
                    type="checkbox"
                    id="topicCopiedNotifications"
                    name="topicCopiedNotifications"
                    checked={settings.topicCopiedNotifications}
                    onChange={handleChange}
                  />
                  Topic Copied Notifications
                </label>
              </div>
            </>
          )}
        </div>

        <button type="submit" className="save-settings-button">
          Save Settings
        </button>
      </form>
    </div>
  );
};

export default Settings;