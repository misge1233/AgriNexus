import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Container, Row, Col, Card, Form, Button, Alert, Modal } from 'react-bootstrap';
import axios from 'axios';
import './Login.css';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm({
    mode: 'onChange'
  });

  // Separate form for registration modal
  const {
    register: registerModal,
    handleSubmit: handleSubmitModal,
    formState: { errors: modalErrors },
    reset: resetModal,
    watch: watchModal
  } = useForm({
    mode: 'onChange'
  });

  // Reset form state when component mounts (after logout)
  useEffect(() => {
    setLoading(false);
    setError('');
    setSuccess('');
    reset();
    resetModal();
  }, [reset, resetModal]);

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      
      const response = await axios.post(endpoint, data, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (isLogin) {
        // Store token and user data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLogin(response.data.user);
        setSuccess('Login successful! Redirecting...');
      } else {
        setSuccess('Registration successful! Please login.');
        setIsLogin(true);
        reset();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (data) => {
    setLoading(true);
    setError('');

    try {
      await axios.post('/api/auth/register', data);
      setSuccess('Registration successful! Please login.');
      setShowRegisterModal(false);
      resetModal();
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-overlay"></div>
      </div>
      
      <Container className="login-content">
        <Row className="justify-content-center align-items-center min-vh-100">
          <Col xs={12} sm={10} md={8} lg={6} xl={5}>
            <div className="login-back-home">
              <button type="button" className="login-back-home-btn" onClick={() => navigate('/')}>
                ← Back to home
              </button>
            </div>
            <Card className="login-card">
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <div className="login-logo">
                    🌱 AgriNexus Africa
                  </div>
                  <h2 className="login-title">
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                  </h2>
                  <p className="login-subtitle">
                    {isLogin 
                      ? 'Sign in to access your personalized agriculture advisory'
                      : 'Join AgriNexus Africa for smart farming solutions'
                    }
                  </p>
                </div>

                {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
                {success && <Alert variant="success" className="mb-3">{success}</Alert>}

                <Form onSubmit={handleSubmit(onSubmit)}>
                  {isLogin ? (
                    // Login form
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>Username or Email</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter your username or email"
                          {...register('username', { 
                            required: 'Username or email is required' 
                          })}
                          className={errors.username ? 'is-invalid' : ''}
                        />
                        {errors.username && (
                          <Form.Control.Feedback type="invalid">
                            {errors.username.message}
                          </Form.Control.Feedback>
                        )}
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label>Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="Enter your password"
                          {...register('password', { 
                            required: 'Password is required',
                            minLength: {
                              value: 6,
                              message: 'Password must be at least 6 characters'
                            }
                          })}
                          className={errors.password ? 'is-invalid' : ''}
                        />
                        {errors.password && (
                          <Form.Control.Feedback type="invalid">
                            {errors.password.message}
                          </Form.Control.Feedback>
                        )}
                      </Form.Group>
                    </>
                  ) : (
                    // Registration form
                    <>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Username *</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Choose a username"
                              {...register('username', { 
                                required: 'Username is required',
                                minLength: {
                                  value: 3,
                                  message: 'Username must be at least 3 characters'
                                }
                              })}
                              className={errors.username ? 'is-invalid' : ''}
                            />
                            {errors.username && (
                              <Form.Control.Feedback type="invalid">
                                {errors.username.message}
                              </Form.Control.Feedback>
                            )}
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Email *</Form.Label>
                            <Form.Control
                              type="email"
                              placeholder="Enter your email"
                              {...register('email', { 
                                required: 'Email is required',
                                pattern: {
                                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                  message: 'Invalid email address'
                                }
                              })}
                              className={errors.email ? 'is-invalid' : ''}
                            />
                            {errors.email && (
                              <Form.Control.Feedback type="invalid">
                                {errors.email.message}
                              </Form.Control.Feedback>
                            )}
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Full Name *</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter your full name"
                              {...register('fullName', { 
                                required: 'Full name is required' 
                              })}
                              className={errors.fullName ? 'is-invalid' : ''}
                            />
                            {errors.fullName && (
                              <Form.Control.Feedback type="invalid">
                                {errors.fullName.message}
                              </Form.Control.Feedback>
                            )}
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Gender</Form.Label>
                            <Form.Select
                              {...register('sex')}
                              className={errors.sex ? 'is-invalid' : ''}
                            >
                              <option value="">Select gender</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </Form.Select>
                            {errors.sex && (
                              <Form.Control.Feedback type="invalid">
                                {errors.sex.message}
                              </Form.Control.Feedback>
                            )}
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Phone</Form.Label>
                            <Form.Control
                              type="tel"
                              placeholder="Enter your phone number"
                              {...register('phone')}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Location</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter your location"
                              {...register('location')}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Farm Size (hectares)</Form.Label>
                            <Form.Control
                              type="number"
                              step="0.01"
                              placeholder="Enter farm size"
                              {...register('farmSize')}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Primary Crop</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Enter your primary crop"
                              {...register('primaryCrop')}
                            />
                          </Form.Group>
                        </Col>
                      </Row>



                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Password *</Form.Label>
                            <Form.Control
                              type="password"
                              placeholder="Create a password"
                              {...register('password', { 
                                required: 'Password is required',
                                minLength: {
                                  value: 6,
                                  message: 'Password must be at least 6 characters'
                                }
                              })}
                              className={errors.password ? 'is-invalid' : ''}
                            />
                            {errors.password && (
                              <Form.Control.Feedback type="invalid">
                                {errors.password.message}
                              </Form.Control.Feedback>
                            )}
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Confirm Password *</Form.Label>
                            <Form.Control
                              type="password"
                              placeholder="Confirm your password"
                              {...register('confirmPassword', { 
                                required: 'Please confirm your password',
                                validate: value => value === watch('password') || 'Passwords do not match'
                              })}
                              className={errors.confirmPassword ? 'is-invalid' : ''}
                            />
                            {errors.confirmPassword && (
                              <Form.Control.Feedback type="invalid">
                                {errors.confirmPassword.message}
                              </Form.Control.Feedback>
                            )}
                          </Form.Group>
                        </Col>
                      </Row>
                    </>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-100 mb-3"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        {isLogin ? 'Signing In...' : 'Creating Account...'}
                      </>
                    ) : (
                      isLogin ? 'Sign In' : 'Create Account'
                    )}
                  </Button>

                  <div className="text-center">
                    <p className="mb-0">
                      {!isLogin && "Already have an account? "}
                      {!isLogin && (
                        <Button
                          variant="link"
                          className="p-0 text-decoration-none"
                          onClick={() => {
                            setIsLogin(true);
                            reset();
                            setError('');
                            setSuccess('');
                          }}
                        >
                          Sign in here
                        </Button>
                      )}
                    </p>
                  </div>
                </Form>

                {isLogin && (
                  <div className="text-center mt-4">
                    <p className="mb-2">Don't you have account?</p>
                    <Button
                      variant="outline-primary"
                      onClick={() => setShowRegisterModal(true)}
                    >
                      Sign up here
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Registration Modal */}
      <Modal show={showRegisterModal} onHide={() => setShowRegisterModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Account</Modal.Title>
        </Modal.Header>
                 <Modal.Body>
           <Form onSubmit={handleSubmitModal(handleRegister)}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Username *</Form.Label>
                                     <Form.Control
                     type="text"
                     placeholder="Choose a username"
                     {...registerModal('username', { 
                       required: 'Username is required',
                       minLength: {
                         value: 3,
                         message: 'Username must be at least 3 characters'
                       }
                     })}
                   />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                                     <Form.Control
                     type="email"
                     placeholder="Enter your email"
                     {...registerModal('email', { 
                       required: 'Email is required',
                       pattern: {
                         value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                         message: 'Invalid email address'
                       }
                     })}
                   />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Full Name *</Form.Label>
                                     <Form.Control
                     type="text"
                     placeholder="Enter your full name"
                     {...registerModal('fullName', { 
                       required: 'Full name is required' 
                     })}
                   />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Gender</Form.Label>
                  <Form.Select
                    {...registerModal('sex')}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                                     <Form.Control
                     type="tel"
                     placeholder="Enter your phone number"
                     {...registerModal('phone')}
                   />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Location</Form.Label>
                                     <Form.Control
                     type="text"
                     placeholder="Enter your location"
                     {...registerModal('location')}
                   />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Farm Size (hectares)</Form.Label>
                                     <Form.Control
                     type="number"
                     step="0.01"
                     placeholder="Enter farm size"
                     {...registerModal('farmSize')}
                   />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Primary Crop</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter your primary crop"
                    {...registerModal('primaryCrop')}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Password *</Form.Label>
                                     <Form.Control
                     type="password"
                     placeholder="Create a password"
                     {...registerModal('password', { 
                       required: 'Password is required',
                       minLength: {
                         value: 6,
                         message: 'Password must be at least 6 characters'
                       }
                     })}
                   />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Confirm Password *</Form.Label>
                                     <Form.Control
                     type="password"
                     placeholder="Confirm your password"
                     {...registerModal('confirmPassword', { 
                       required: 'Please confirm your password',
                       validate: value => value === watchModal('password') || 'Passwords do not match'
                     })}
                   />
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowRegisterModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Login;
