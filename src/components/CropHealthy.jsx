import React, { useState, useRef } from 'react';
import './CropHealthy.css';

const getHealthStatus = (result) => {
  if (!result) return null;
  const { HLT, NOT_HLT } = result;
  if (HLT === undefined || NOT_HLT === undefined) return null;
  if (HLT > NOT_HLT) {
    return { label: 'Unhealthy', icon: '❌', color: '#d32f2f', prob: HLT, severity: 'High Risk' };
  } else {
    return { label: 'Healthy', icon: '✅', color: '#388e3c', prob: NOT_HLT, severity: 'Good Condition' };
  }
};

const CropHealthy = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const handleFile = (file) => {
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPEG, PNG, etc.)');
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }

    setSelectedFile(file);
    setResult(null);
    setError(null);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      
      const response = await fetch('/api/crophealth', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Server error: ' + response.status);
      }
      
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else if (data.HLT === undefined && data.NOT_HLT === undefined && data.data) {
        // Some APIs wrap result in data
        setResult(data.data);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError('Failed to analyze crop health. Please try again or check the server connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const healthStatus = getHealthStatus(result);

  return (
    <div className="crop-container">
      {/* Header Section */}
      <div className="crop-header-section">
        <div className="header-content">
          <div className="header-icon">🌱</div>
          <h1>Crop Health Analyzer</h1>
          <p>Upload a clear image of your crop to check its health status</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="crop-upload-section">
        <div className="upload-container">
          {/* Drag & Drop Area */}
          <div 
            className={`upload-area ${dragActive ? 'drag-active' : ''} ${previewUrl ? 'has-image' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="file-input"
            />
            
            {!previewUrl ? (
              <div className="upload-content">
                <div className="upload-icon">📷</div>
                <h3>Upload Crop Image</h3>
                <p>Drag & drop your image here or click to browse</p>
                <div className="upload-hint">
                  <span>Supports: JPEG, PNG, WebP</span>
                  <span>Max size: 5MB</span>
                </div>
              </div>
            ) : (
              <div className="image-preview-container">
                <img src={previewUrl} alt="Crop preview" className="preview-image" />
                <div className="image-overlay">
                  <button 
                    className="change-image-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReset();
                    }}
                  >
                    Change Image
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            {selectedFile && (
              <button 
                className="analyze-button"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="button-spinner"></div>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <span className="button-icon">🔍</span>
                    <span>Analyze Health</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <div className="error-content">
            <h4>Upload Error</h4>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Results Section */}
      {healthStatus && (
        <div className="crop-results">
          <div className="result-card">
            <div className="result-header">
              <div className="health-icon" style={{ color: healthStatus.color }}>
                {healthStatus.icon}
              </div>
              <div className="health-info">
                <div className="health-status" style={{ color: healthStatus.color }}>
                  {healthStatus.label}
                </div>
                <div className="health-severity">
                  {healthStatus.severity}
                </div>
              </div>
            </div>
            
            <div className="confidence-section">
              <div className="confidence-label">Confidence Level</div>
              <div className="confidence-bar">
                <div 
                  className="confidence-progress" 
                  style={{ 
                    width: `${healthStatus.prob * 100}%`,
                    backgroundColor: healthStatus.color
                  }}
                ></div>
              </div>
              <div className="confidence-value">
                {(healthStatus.prob * 100).toFixed(1)}%
              </div>
            </div>

            <div className="recommendations">
              <h4>Recommendations</h4>
              {healthStatus.label === 'Healthy' ? (
                <div className="recommendation-list">
                  <div className="recommendation-item">
                    <span className="rec-icon">✅</span>
                    <span>Continue current care practices</span>
                  </div>
                  <div className="recommendation-item">
                    <span className="rec-icon">📊</span>
                    <span>Monitor regularly for early signs of issues</span>
                  </div>
                  <div className="recommendation-item">
                    <span className="rec-icon">💧</span>
                    <span>Maintain proper watering schedule</span>
                  </div>
                </div>
              ) : (
                <div className="recommendation-list">
                  <div className="recommendation-item">
                    <span className="rec-icon">🔍</span>
                    <span>Inspect for pests or disease symptoms</span>
                  </div>
                  <div className="recommendation-item">
                    <span className="rec-icon">🌱</span>
                    <span>Consider soil testing and fertilization</span>
                  </div>
                  <div className="recommendation-item">
                    <span className="rec-icon">👨‍🌾</span>
                    <span>Consult with agricultural expert</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <div className="loading-text">Analyzing crop health...</div>
          <div className="loading-subtext">This may take a few moments</div>
        </div>
      )}

      {/* Empty State */}
      {!selectedFile && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🌾</div>
          <h3>Ready to Analyze</h3>
          <p>Upload a crop image above to start health analysis</p>
        </div>
      )}

      {/* Raw Result Display (for debugging) */}
      {result && !healthStatus && (
        <div className="raw-result">
          <h4>Raw Analysis Result</h4>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default CropHealthy; 