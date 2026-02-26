import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import pool from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Normalize sex to match DB check constraint (Male, Female, Other)
function normalizeSex(value) {
  if (value == null || value === '') return null;
  const v = String(value).toLowerCase();
  if (v === 'male') return 'Male';
  if (v === 'female') return 'Female';
  if (v === 'other') return 'Other';
  return null;
}

// Register new user
router.post('/register', [
  body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Must be a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').notEmpty().withMessage('Full name is required'),
], async (req, res) => {
  try {
    console.log('Registration request received:', { body: req.body });
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password, fullName, sex, phone, location, farmSize, primaryCrop } = req.body;
    const sexNormalized = normalizeSex(sex);
    console.log('Registration data:', { username, email, fullName, sex: sexNormalized, phone, location, farmSize, primaryCrop });

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE username = $1 OR email = $2',
      [username, email]
    );

    if (existingUser.rows.length > 0) {
      console.log('User already exists:', { username, email });
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user (sex normalized to Male/Female/Other for DB check constraint)
    const newUser = await pool.query(
      `INSERT INTO users (username, email, password_hash, full_name, sex, phone, location, farm_size, primary_crop)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, username, email, full_name, sex`,
      [username, email, passwordHash, fullName, sexNormalized, phone, location, farmSize, primaryCrop]
    );

    console.log('User created successfully:', newUser.rows[0]);
    res.status(201).json({
      message: 'User registered successfully',
      user: newUser.rows[0]
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error: ' + error.message });
  }
});

// Login user
router.post('/login', [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  try {
    console.log('=== LOGIN REQUEST START ===');
    console.log('Login request received for username:', req.body.username);
    console.log('Request body:', req.body);
    console.log('Request headers:', req.headers);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Login validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    // Find user
    const userResult = await pool.query(
      'SELECT * FROM users WHERE username = $1 OR email = $1',
      [username]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = userResult.rows[0];

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Clean up any existing sessions for this user (both active and inactive)
    const cleanupResult = await pool.query(
      'DELETE FROM user_sessions WHERE user_id = $1',
      [user.id]
    );
    console.log('Cleaned up', cleanupResult.rowCount, 'existing sessions for user:', user.username);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET || 'default-secret-key',
      { expiresIn: '7d' }
    );

    // Create session in database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const sessionResult = await pool.query(
      'INSERT INTO user_sessions (user_id, session_token, expires_at) VALUES ($1, $2, $3) RETURNING id',
      [user.id, token, expiresAt]
    );
    console.log('Created new session with ID:', sessionResult.rows[0].id);

    // Update last login
    await pool.query(
      'UPDATE users SET last_login = NOW() WHERE id = $1',
      [user.id]
    );

    console.log('Login successful for user:', user.username, 'Token generated');
    console.log('=== LOGIN REQUEST END ===');
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        sex: user.sex,
        phone: user.phone,
        location: user.location,
        farmSize: user.farm_size,
        primaryCrop: user.primary_crop
      }
    });
  } catch (error) {
    console.error('=== LOGIN ERROR ===');
    console.error('Login error:', error);
    console.error('Error stack:', error.stack);
    console.error('=== LOGIN ERROR END ===');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Logout user
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    console.log('Logout request received for user:', req.user.userId);
    
    // Invalidate session
    const result = await pool.query(
      'UPDATE user_sessions SET is_active = false WHERE session_token = $1',
      [req.sessionToken]
    );

    console.log('Session invalidated, rows affected:', result.rowCount);
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    // Even if logout fails, we should still return success to the client
    // since the client will clear localStorage anyway
    res.json({ message: 'Logout successful' });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userResult = await pool.query(
      'SELECT id, username, email, full_name, sex, phone, location, farm_size, primary_crop, created_at, last_login FROM users WHERE id = $1',
      [req.user.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: userResult.rows[0] });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Must be a valid email'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullName, email, sex, phone, location, farmSize, primaryCrop } = req.body;
    const sexNormalized = normalizeSex(sex);

    // Check if email is already taken by another user
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [email, req.user.userId]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email already taken' });
    }

    // Update user
    const updatedUser = await pool.query(
      `UPDATE users 
       SET full_name = $1, email = $2, sex = $3, phone = $4, location = $5, farm_size = $6, primary_crop = $7, updated_at = NOW()
       WHERE id = $8 
       RETURNING id, username, email, full_name, sex, phone, location, farm_size, primary_crop`,
      [fullName, email, sexNormalized, phone, location, farmSize, primaryCrop, req.user.userId]
    );

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser.rows[0]
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Test endpoint to check database connectivity
router.get('/test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() as current_time');
    res.json({ 
      message: 'Database connection successful', 
      timestamp: result.rows[0].current_time 
    });
  } catch (error) {
    console.error('Database test error:', error);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

export default router;
