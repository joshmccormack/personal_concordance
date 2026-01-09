import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { saveAs } from 'file-saver';

const ExportData = ({ userId, topicId, isSharedTopic = false }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Accessibility: Focus management
  const exportButtonRef = React.useRef(null);

  const handleExport = async (exportType) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      
      let response;
      if (exportType === 'full') {
        response = await api.get(`/users/${userId || user.id}/export`);
      } else if (exportType === 'topic') {
        if (isSharedTopic) {
          response = await api.get(`/users/${userId}/shared-topics/${topicId}/export`);
        } else {
          response = await api.get(`/users/${userId || user.id}/topics/${topicId}/export`);
        }
      }
      
      if (response.data.success) {
        // Create a downloadable file
        const exportData = response.data.data;
        const timestamp = new Date().toISOString().slice(0, 10);
        let filename;
        
        if (exportType === 'full') {
          filename = `personal_concordance_export_${timestamp}.json`;
        } else {
          const topicName = exportData.topicName || 'topic';
          filename = `topic_export_${topicName}_${timestamp}.json`;
        }
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        saveAs(blob, filename);
        
        setSuccess('Export successful! Your file should download automatically.');
      }
    } catch (err) {
      setError('Failed to export data');
      console.error('Export error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="export-container">
      <h3>Export Data</h3>
      <p>Download your concordance data for offline use.</p>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      
      <div className="export-buttons">
        {!topicId ? (
          <button
            ref={exportButtonRef}
            onClick={() => handleExport('full')}
            disabled={loading}
            className="btn-primary"
            aria-busy={loading}
            aria-label={loading ? 'Exporting data, please wait' : 'Export full concordance data'}
          >
            {loading ? 'Exporting...' : 'Export Full Concordance'}
          </button>
        ) : (
          <button
            ref={exportButtonRef}
            onClick={() => handleExport('topic')}
            disabled={loading}
            className="btn-primary"
            aria-busy={loading}
            aria-label={loading ? 'Exporting topic data, please wait' : 'Export this topic data'}
          >
            {loading ? 'Exporting...' : `Export This Topic`}
          </button>
        )}
      </div>
      
      <div className="export-info">
        <p><strong>Note:</strong> Exported data includes all your passages, notes, topics, and metadata.</p>
        <p>You can import this data later or use it for backup purposes.</p>
      </div>
    </div>
  );
};

export default ExportData;