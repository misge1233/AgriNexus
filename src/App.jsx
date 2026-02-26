import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Import components
import Login from './components/Login.jsx';
import UserProfile from './components/UserProfile.jsx';
import FertilizerChat from './components/FertilizerChat.jsx';
import WeatherForecast from './components/WeatherForecast.jsx';
import DeforestationInfo from './components/DeforestationInfo.jsx';
import FloodForecast from './components/FloodForecast.jsx';
import SoilType from './components/SoilType.jsx';
import CropHealthy from './components/CropHealthy.jsx';
import Landing from './components/Landing.jsx';

function AppContent() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('fertilizer');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    console.log('App useEffect - checking login state:', { 
      hasToken: !!token, 
      hasUserData: !!userData,
      tokenLength: token?.length 
    });
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        console.log('Setting user from localStorage:', parsedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } else {
      console.log('No valid login data found in localStorage');
    }
  }, []);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-dropdown-container')) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  const handleLogin = (userData) => {
    console.log('handleLogin called with userData:', userData);
    setUser(userData);
    // Reset to default tab when logging in
    setActiveTab('fertilizer');
    // Navigate to home page after login
    navigate('/');
  };

  const handleLogout = () => {
    // Clear user state and localStorage
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Force a page reload to ensure clean state
    window.location.reload();
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setShowMobileMenu(false);
    navigate('/');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'fertilizer':
        return <FertilizerChat />;
      case 'weather':
        return <WeatherForecast />;
      case 'deforestation':
        return <DeforestationInfo />;
      case 'flood':
        return <FloodForecast />;
      case 'soil':
        return <SoilType />;
      case 'crophealth':
        return <CropHealthy />;
      default:
        return <FertilizerChat />;
    }
  };

  // Navigation items configuration
  const navigationItems = [
    {
      id: 'fertilizer',
      icon: '💬',
      title: 'Fertilizer',
      subtitle: 'Chat',
      color: 'gradient'
    },
    {
      id: 'weather',
      icon: '🌤️',
      title: 'Weather',
      subtitle: 'Forecast',
      color: 'green'
    },
    {
      id: 'deforestation',
      icon: '🌳',
      title: 'Deforestation',
      subtitle: 'Info',
      color: 'green'
    },
    {
      id: 'flood',
      icon: '🌊',
      title: 'Flood',
      subtitle: 'Forecast',
      color: 'green'
    },
    {
      id: 'soil',
      icon: '🌱',
      title: 'Soil',
      subtitle: 'Type',
      color: 'green'
    },
    {
      id: 'crophealth',
      icon: '🩺',
      title: 'Crop',
      subtitle: 'Health',
      color: 'green'
    }
  ];

  // If user is not logged in: landing at /, login at /login
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <div className="App">
      {/* Modern Header Navigation */}
      <header className="app-header">
        <div className="header-container">
          {/* Mobile Menu Toggle - Left Side */}
          <button
            className="mobile-menu-toggle"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
          </button>

          {/* Brand Section */}
          <div className="brand-section">
            <div className="brand-icon">🌱</div>
            <div className="brand-text">AgriNexus Africa</div>
          </div>

          {/* Desktop Navigation */}
          <nav className="desktop-navigation">
            <div className="nav-cards">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  className={`nav-card ${activeTab === item.id ? 'active' : ''} ${item.color}`}
                  onClick={() => handleTabChange(item.id)}
                >
                  <div className="nav-icon">{item.icon}</div>
                  <div className="nav-text">
                    <div className="nav-title">{item.title}</div>
                    <div className="nav-subtitle">{item.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          </nav>

          {/* User Profile Section */}
          <div className="user-section">
            <div className="user-dropdown-container">
              <button
                className={`user-card ${showUserMenu ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('User card clicked, toggling menu');
                  setShowUserMenu(!showUserMenu);
                }}
              >
                <div className="user-icon">👤</div>
                <div className="user-text">
                  <div className="user-name">{user.fullName || user.username}</div>
                </div>
              </button>

              {/* User Dropdown Menu */}
              {showUserMenu && (
                <div className="user-dropdown-menu">
                  <button
                    className="dropdown-item"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Profile clicked');
                      setShowUserMenu(false);
                      setTimeout(() => {
                        navigate('/profile');
                      }, 100);
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    <div className="dropdown-icon">👤</div>
                    <div className="dropdown-text">Profile</div>
                  </button>
                  <button
                    className="dropdown-item"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Sign out clicked');
                      setShowUserMenu(false);
                      setTimeout(() => {
                        handleLogout();
                      }, 100);
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    <div className="dropdown-icon">🚪</div>
                    <div className="dropdown-text">Sign Out</div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

      </header>

      {/* Mobile Navigation Overlay - Moved outside header */}
      {showMobileMenu && (
        <div 
          className="mobile-navigation-overlay"
          onClick={() => setShowMobileMenu(false)}
        >
          <div 
            className="mobile-navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-nav-header">
              <div className="mobile-brand">
                <div className="brand-icon">🌱</div>
                <div className="brand-text">AgriNexus Africa</div>
              </div>
              <button
                className="mobile-close-btn"
                onClick={() => setShowMobileMenu(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="mobile-nav-cards">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  className={`mobile-nav-card ${activeTab === item.id ? 'active' : ''} ${item.color}`}
                  onClick={() => handleTabChange(item.id)}
                >
                  <div className="nav-icon">{item.icon}</div>
                  <div className="nav-text">
                    <div className="nav-title">{item.title}</div>
                    <div className="nav-subtitle">{item.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="mobile-user-actions">
              <button
                className="mobile-user-card"
                onClick={() => {
                  navigate('/profile');
                  setShowMobileMenu(false);
                }}
              >
                <div className="user-icon">👤</div>
                <div className="user-text">
                  <div className="user-name">{user.fullName || user.username}</div>
                  <div className="user-action">View Profile</div>
                </div>
              </button>
              
              <button
                className="mobile-logout-btn"
                onClick={() => {
                  handleLogout();
                  setShowMobileMenu(false);
                }}
              >
                <div className="logout-icon">🚪</div>
                <div className="logout-text">Sign Out</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="content-wrapper">
        <Container>
          <Routes>
            <Route path="/" element={
              <Row>
                <Col>
                  {renderContent()}
                </Col>
              </Row>
            } />
            <Route path="/profile" element={<UserProfile user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Container>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App; 