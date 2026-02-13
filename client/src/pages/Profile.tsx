import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';
import api from '../services/api';
import './Profile.css';

const Profile: React.FC = () => {
  const { user: authUser, updateUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [editing, setEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<{
    username?: string;
    email?: string;
    name?: string;
    bio?: string;
    privacySettings?: {
      sharePassages: boolean;
      shareTopics: boolean;
      shareProfile: boolean;
    };
    notificationSettings?: {
      emailNotifications: boolean;
      passageShared: boolean;
      topicCopied: boolean;
    };
  }>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        if (!authUser?._id) throw new Error('User not authenticated');
        
        // Get full user data
        const response = await api.getUserById(authUser._id);
        
        if (response.success && response.data) {
          setUser(response.data);
          setFormData({
            username: response.data.username,
            email: response.data.email,
            name: response.data.name || '',
            bio: response.data.bio || '',
            privacySettings: response.data.privacySettings || {
              sharePassages: true,
              shareTopics: true,
              shareProfile: true
            },
            notificationSettings: response.data.notificationSettings || {
              emailNotifications: true,
              passageShared: true,
              topicCopied: true
            }
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, [authUser?._id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePrivacyChange = (setting: keyof NonNullable<typeof formData['privacySettings']>) => {
    setFormData(prev => {
      const currentSettings = prev.privacySettings || {
        sharePassages: true,
        shareTopics: true,
        shareProfile: true
      };
      return {
        ...prev,
        privacySettings: {
          ...currentSettings,
          [setting]: !currentSettings[setting as keyof typeof currentSettings]
        }
      };
    });
  };

  const handleNotificationChange = (setting: keyof NonNullable<typeof formData['notificationSettings']>) => {
    setFormData(prev => {
      const currentSettings = prev.notificationSettings || {
        emailNotifications: true,
        passageShared: true,
        topicCopied: true
      };
      return {
        ...prev,
        notificationSettings: {
          ...currentSettings,
          [setting]: !currentSettings[setting as keyof typeof currentSettings]
        }
      };
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      if (!user?.id) throw new Error('User not authenticated');
      
      await updateUser(formData);
      
      // Refresh user data
      const response = await api.getUserById(user.id);
      if (response.success && response.data) {
        setUser(response.data);
      }
      
      setEditing(false);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="profile loading">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="profile error">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="profile">
      <div className="profile-header">
        <h1>Your Profile</h1>
        <p className="profile-subtitle">Manage your account settings and preferences</p>
      </div>
      
      {success && <div className="profile-success">{success}</div>}
      {error && <div className="profile-error">{error}</div>}
      
      <div className="profile-content">
        <div className="profile-section">
          <h2>Personal Information</h2>
          
          {editing ? (
            <div className="edit-form">
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username || ''}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio || ''}
                  onChange={handleInputChange}
                  rows={4}
                />
              </div>
              
              <div className="form-actions">
                <button onClick={handleSave} disabled={loading} className="save-button">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button onClick={() => setEditing(false)} disabled={loading} className="cancel-button">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="profile-info">
              <div className="info-row">
                <span className="info-label">Username:</span>
                <span className="info-value">{user?.username}</span>
              </div>
              
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">{user?.email}</span>
              </div>
              
              {user?.name && (
                <div className="info-row">
                  <span className="info-label">Name:</span>
                  <span className="info-value">{user.name}</span>
                </div>
              )}
              
              {user?.bio && (
                <div className="info-row">
                  <span className="info-label">Bio:</span>
                  <span className="info-value">{user.bio}</span>
                </div>
              )}
              
              <button onClick={() => setEditing(true)} className="edit-button">
                Edit Profile
              </button>
            </div>
          )}
        </div>

        <div className="profile-section">
          <h2>Privacy Settings</h2>
          
          <div className="settings-group">
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={formData.privacySettings?.sharePassages || false}
                  onChange={() => handlePrivacyChange('sharePassages')}
                  disabled={!editing}
                />
                Allow others to see my saved passages
              </label>
            </div>
            
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={formData.privacySettings?.shareTopics || false}
                  onChange={() => handlePrivacyChange('shareTopics')}
                  disabled={!editing}
                />
                Allow others to see my topics
              </label>
            </div>
            
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={formData.privacySettings?.shareProfile || false}
                  onChange={() => handlePrivacyChange('shareProfile')}
                  disabled={!editing}
                />
                Allow others to see my profile
              </label>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Notification Settings</h2>
          
          <div className="settings-group">
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={formData.notificationSettings?.emailNotifications || false}
                  onChange={() => handleNotificationChange('emailNotifications')}
                  disabled={!editing}
                />
                Email notifications
              </label>
            </div>
            
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={formData.notificationSettings?.passageShared || false}
                  onChange={() => handleNotificationChange('passageShared')}
                  disabled={!editing}
                />
                Notify when someone saves my shared passages
              </label>
            </div>
            
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={formData.notificationSettings?.topicCopied || false}
                  onChange={() => handleNotificationChange('topicCopied')}
                  disabled={!editing}
                />
                Notify when someone copies my topics
              </label>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Account Actions</h2>
          
          <div className="account-actions">
            <button className="change-password">Change Password</button>
            <button className="export-data">Export My Data</button>
            <button className="delete-account">Delete Account</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;