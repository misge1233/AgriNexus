import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Container, Row, Col, Card, Form, Button, Alert, Badge, Modal } from 'react-bootstrap';
import axios from 'axios';
import './UserProfile.css';

const UserProfile = ({ user, onLogout, onUpdateUser }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [userStats, setUserStats] = useState({
    totalQueries: 0,
    lastActivity: null,
    memberSince: null
  });
  const [incentiveData, setIncentiveData] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm();

  useEffect(() => {
    if (user) {
      setValue('fullName', user.fullName || '');
      setValue('email', user.email || '');
      setValue('sex', user.sex || '');
      setValue('phone', user.phone || '');
      setValue('location', user.location || '');
      setValue('farmSize', user.farmSize || '');
      setValue('primaryCrop', user.primaryCrop || '');
    }
  }, [user, setValue]);

  // Fetch incentive program data for women farmers
  useEffect(() => {
    const fetchIncentiveData = async () => {
      if (user?.sex === 'Female') {
        try {
          const token = localStorage.getItem('token');
          const response = await axios.get('/api/analytics/user-incentive-status', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setIncentiveData(response.data.data);
        } catch (error) {
          console.error('Error fetching incentive data:', error);
        }
      }
    };

    fetchIncentiveData();
  }, [user]);

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put('/api/auth/profile', data, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess('Profile updated successfully!');
      onUpdateUser(response.data.user);
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // Try to call the backend logout endpoint, but don't fail if it doesn't work
        await axios.post('/api/auth/logout', {}, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000 // 5 second timeout
        }).catch(error => {
          // If the logout API call fails (e.g., token expired), just log it and continue
          console.log('Backend logout failed (this is normal if token expired):', error.message);
        });
      }
    } catch (error) {
      // If there's any other error, just log it and continue
      console.log('Logout error:', error.message);
    } finally {
      // Always clear local storage and call onLogout, regardless of backend response
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      onLogout();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getMemberSinceDays = () => {
    if (!user?.created_at) return 0;
    const created = new Date(user.created_at);
    const now = new Date();
    return Math.floor((now - created) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="profile-container">
      {/* Header Section */}
      <div className="profile-header-section">
        <div className="header-content">
          <div className="header-icon">👤</div>
          <h1>User Profile</h1>
          <p>Manage your account and preferences</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">
        <div className="content-wrapper">
          {/* Error/Success Messages */}
          {error && (
            <div className="error-container">
              <div className="error-icon">⚠️</div>
              <div className="error-content">
                <h4>Update Error</h4>
                <p>{error}</p>
              </div>
            </div>
          )}
          
          {success && (
            <div className="success-container">
              <div className="success-icon">✅</div>
              <div className="success-content">
                <h4>Success!</h4>
                <p>{success}</p>
              </div>
            </div>
          )}

          {/* Profile Overview Card */}
          <div className="overview-card">
            <div className="overview-header">
              <div className="user-avatar">
                <span className="avatar-text">{user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}</span>
              </div>
              <div className="user-info">
                <h2 className="user-name">{user?.fullName || user?.username}</h2>
                <p className="user-email">{user?.email}</p>
                <div className="user-status">
                  <Badge bg="success" className="status-badge">Active Member</Badge>
                  <span className="member-days">{getMemberSinceDays()} days</span>
                </div>
                {user?.sex === 'Female' && (
                  <div className="women-farmer-badge">
                    <Badge bg="warning" className="women-badge">
                      🌱 Women Farmer - Eligible for Incentives
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Women Farmers Incentive Program Card */}
          {user?.sex === 'Female' && (
            <div className="incentive-program-card">
              <div className="card-header">
                <h3>🌟 Women Farmers Incentive Program</h3>
                <p>Track your progress and earn rewards for agricultural success!</p>
              </div>
              <div className="card-body">
                <div className="incentive-features">
                  <div className="feature-item">
                    <div className="feature-icon">📊</div>
                    <div className="feature-content">
                      <h4>Progress Tracking</h4>
                      <p>Monitor your yield improvements and farming success</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-icon">💰</div>
                    <div className="feature-content">
                      <h4>Financial Rewards</h4>
                      <p>Earn incentives for verified improvements in yield and income</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-icon">👥</div>
                    <div className="feature-content">
                      <h4>Community Leadership</h4>
                      <p>Become a role model inspiring other women in your community</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <div className="feature-icon">🌍</div>
                    <div className="feature-content">
                      <h4>Sustainable Impact</h4>
                      <p>Create lasting economic and social change for your community</p>
                    </div>
                  </div>
                </div>
                {incentiveData && (
                  <div className="incentive-progress">
                    <div className="progress-stats">
                      <div className="stat-item">
                        <div className="stat-number">{incentiveData.totalActivities}</div>
                        <div className="stat-label">Total Activities</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-number">{incentiveData.progressLevel}</div>
                        <div className="stat-label">Progress Level</div>
                      </div>
                      <div className="stat-item">
                        <div className="stat-number">{incentiveData.nextMilestone}</div>
                        <div className="stat-label">Next Milestone</div>
                      </div>
                    </div>
                  </div>
                )}
                <div className="incentive-cta">
                  <button className="track-progress-btn">
                    <span className="btn-icon">📈</span>
                    <span>Start Tracking Progress</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button 
              className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <span className="tab-icon">📝</span>
              <span className="tab-text">Profile</span>
            </button>
            <button 
              className={`tab-button ${activeTab === 'account' ? 'active' : ''}`}
              onClick={() => setActiveTab('account')}
            >
              <span className="tab-icon">⚙️</span>
              <span className="tab-text">Account</span>
            </button>
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="tab-content">
              <div className="profile-form-card">
                <div className="card-header">
                  <h3>Personal Information</h3>
                  <p>Update your personal details and farming information</p>
                </div>
                <div className="card-body">
                  <Form onSubmit={handleSubmit(onSubmit)}>
                    <div className="form-section">
                      <h4>Basic Information</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Full Name *</label>
                          <input
                            type="text"
                            placeholder="Enter your full name"
                            {...register('fullName', { 
                              required: 'Full name is required' 
                            })}
                            className={errors.fullName ? 'error' : ''}
                          />
                          {errors.fullName && (
                            <span className="error-message">{errors.fullName.message}</span>
                          )}
                        </div>
                        <div className="form-group">
                          <label>Sex *</label>
                          <select
                            {...register('sex', { 
                              required: 'Sex is required' 
                            })}
                            className={errors.sex ? 'error' : ''}
                          >
                            <option value="">Select your sex</option>
                            <option value="Female">Female</option>
                            <option value="Male">Male</option>
                            <option value="Other">Other</option>
                          </select>
                          {errors.sex && (
                            <span className="error-message">{errors.sex.message}</span>
                          )}
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Email *</label>
                          <input
                            type="email"
                            placeholder="Enter your email"
                            {...register('email', { 
                              required: 'Email is required',
                              pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: 'Invalid email address'
                              }
                            })}
                            className={errors.email ? 'error' : ''}
                          />
                          {errors.email && (
                            <span className="error-message">{errors.email.message}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="form-section">
                      <h4>Contact Information</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Phone Number</label>
                          <input
                            type="tel"
                            placeholder="Enter your phone number"
                            {...register('phone')}
                          />
                        </div>
                        <div className="form-group">
                          <label>Location</label>
                          <input
                            type="text"
                            placeholder="Enter your location"
                            {...register('location')}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-section">
                      <h4>Farming Information</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Farm Size (hectares)</label>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="Enter farm size"
                            {...register('farmSize')}
                          />
                        </div>
                        <div className="form-group">
                          <label>Primary Crop</label>
                          <input
                            type="text"
                            placeholder="Enter your primary crop"
                            {...register('primaryCrop')}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-actions">
                      <button
                        type="submit"
                        className="update-button"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <div className="button-spinner"></div>
                            <span>Updating...</span>
                          </>
                        ) : (
                          <>
                            <span className="button-icon">💾</span>
                            <span>Update Profile</span>
                          </>
                        )}
                      </button>
                    </div>
                  </Form>
                </div>
              </div>
            </div>
          )}

          {/* Account Tab */}
          {activeTab === 'account' && (
            <div className="tab-content">
              <div className="account-info-card">
                <div className="card-header">
                  <h3>Account Information</h3>
                  <p>Your account details and statistics</p>
                </div>
                <div className="card-body">
                  <div className="info-grid">
                    <div className="info-item">
                      <div className="info-icon">👤</div>
                      <div className="info-content">
                        <label>Username</label>
                        <span className="info-value">{user?.username}</span>
                      </div>
                    </div>
                    <div className="info-item">
                      <div className="info-icon">📅</div>
                      <div className="info-content">
                        <label>Member Since</label>
                        <span className="info-value">{formatDate(user?.created_at)}</span>
                      </div>
                    </div>
                    <div className="info-item">
                      <div className="info-icon">🕒</div>
                      <div className="info-content">
                        <label>Last Login</label>
                        <span className="info-value">{formatDate(user?.last_login)}</span>
                      </div>
                    </div>
                    <div className="info-item">
                      <div className="info-icon">📊</div>
                      <div className="info-content">
                        <label>Account Status</label>
                        <Badge bg="success" className="status-badge">Active</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="account-actions-card">
                <div className="card-header">
                  <h3>Account Actions</h3>
                  <p>Manage your account settings</p>
                </div>
                <div className="card-body">
                  <div className="actions-list">
                    <button 
                      className="action-button danger"
                      onClick={() => setShowLogoutModal(true)}
                    >
                      <span className="action-icon">🚪</span>
                      <span className="action-text">Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <Modal show={showLogoutModal} onHide={() => setShowLogoutModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Sign Out</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to sign out? You'll need to sign in again to access your account.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLogoutModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleLogout}>
            Sign Out
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UserProfile;
