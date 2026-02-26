import express from 'express';
import cors from 'cors';
import { WeatherClient, FloodClient, DeforestationClient, SoilClient, GeocoderClient } from 'openepi-client';
import multer from 'multer';
import { CropHealthClient } from 'openepi-client';
import pool from './database.js';
import authRoutes from './routes/auth.js';
import analyticsRoutes from './routes/analytics.js';

const upload = multer();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.CORS_ORIGIN || 'https://hackaton6.vercel.app'] 
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Authentication routes
app.use('/api/auth', authRoutes);

// Analytics routes
app.use('/api/analytics', analyticsRoutes);

app.get('/api/weather', async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing lat or lon parameter' });
    }
    try {
        const weatherClient = new WeatherClient();
        const result = await weatherClient.getLocationForecast({ lat, lon });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Flood API endpoints
app.get('/api/flood/thresholds', async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing lat or lon parameter' });
    }
    try {
        const floodClient = new FloodClient();
        const result = await floodClient.getThresholds({ lat, lon });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/flood/summary', async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing lat or lon parameter' });
    }
    try {
        const floodClient = new FloodClient();
        const result = await floodClient.getSummaryForecast({ lat, lon });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/flood/detailed', async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing lat or lon parameter' });
    }
    try {
        const floodClient = new FloodClient();
        const result = await floodClient.getDetailedForecast({ lat, lon });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Legacy flood endpoint for backward compatibility
app.get('/api/flood', async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing lat or lon parameter' });
    }
    try {
        const floodClient = new FloodClient();
        const result = await floodClient.getSummaryForecast({ lat, lon });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/deforestation', async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing lat or lon parameter' });
    }
    try {
        const deforestationClient = new DeforestationClient();
        const result = await deforestationClient.getBasin({ lat, lon });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/soil', async (req, res) => {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing lat or lon parameter' });
    }
    try {
        const soilClient = new SoilClient();
        const result = await soilClient.getSoilType({ lat, lon });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/geocode', async (req, res) => {
    const { q } = req.query;
    if (!q) {
        return res.status(400).json({ error: 'Missing q (location name) parameter' });
    }
    try {
        const geocoderClient = new GeocoderClient();
        const result = await geocoderClient.getGeocoding({ q });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/crophealth', upload.single('image'), async (req, res) => {
    console.log('POST /api/crophealth called');
    if (!req.file) {
        console.error('No file uploaded');
        return res.status(400).json({ error: 'No image file uploaded' });
    }
    console.log('File info:', {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        bufferType: typeof req.file.buffer
    });
    try {
        const client = new CropHealthClient();
        const result = await client.getBinaryPrediction(req.file.buffer);
        console.log('Prediction result:', result);
        res.json(result);
    } catch (err) {
        console.error('CropHealth prediction error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Health check endpoint for Railway
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    let dbStatus = 'unknown';
    let dbDetails = null;
    
    try {
      const dbResult = await pool.query('SELECT NOW() as current_time');
      dbStatus = 'connected';
      dbDetails = {
        current_time: dbResult.rows[0].current_time,
        host: process.env.PGHOST || process.env.DB_HOST,
        database: process.env.PGDATABASE || process.env.DB_NAME
      };
    } catch (dbError) {
      dbStatus = 'disconnected';
      dbDetails = {
        error: dbError.message,
        code: dbError.code
      };
    }
    
    res.status(200).json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      port: PORT,
      database: {
        status: dbStatus,
        details: dbDetails
      },
      message: 'AgriPulse backend is running'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error.message,
      message: 'Health check failed'
    });
  }
});

// Simple test endpoint
app.get('/', (req, res) => {
    res.status(200).json({ 
        message: 'AgriPulse Backend API',
        status: 'running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        endpoints: {
            health: '/api/health',
            weather: '/api/weather?lat=40.7128&lon=-74.0060',
            flood: '/api/flood?lat=40.7128&lon=-74.0060',
            deforestation: '/api/deforestation?lat=40.7128&lon=-74.0060',
            soil: '/api/soil?lat=40.7128&lon=-74.0060',
            geocode: '/api/geocode?q=New York',
            crophealth: '/api/crophealth (POST with image)'
        }
    });
});

// Database setup function
const setupDatabase = async () => {
  try {
    console.log('🔧 Setting up database tables...');
    console.log('📊 Environment:', process.env.NODE_ENV || 'development');
    console.log('🔌 Database config:', {
      host: process.env.PGHOST || process.env.DB_HOST,
      port: process.env.PGPORT || process.env.DB_PORT || 5432,
      database: process.env.PGDATABASE || process.env.DB_NAME,
      user: process.env.PGUSER || process.env.DB_USER,
      ssl: process.env.NODE_ENV === 'production' ? 'enabled' : 'disabled'
    });
    
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100),
        sex VARCHAR(10),
        phone VARCHAR(20),
        location VARCHAR(200),
        farm_size DECIMAL(10,2),
        primary_crop VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP,
        is_active BOOLEAN DEFAULT TRUE
      );
    `);

    // Add sex column if it doesn't exist (for existing tables)
    try {
      await pool.query(`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS sex VARCHAR(10);
      `);
      console.log('✅ Sex column added/verified');
    } catch (alterError) {
      console.log('⚠️ Sex column already exists or error:', alterError.message);
    }

    // Create user_sessions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        session_token VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL,
        is_active BOOLEAN DEFAULT TRUE
      );
    `);

    // Create user_activities table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_activities (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        activity_type VARCHAR(50) NOT NULL,
        activity_data JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✅ Database tables setup completed');
  } catch (error) {
    console.error('❌ Database setup error:', error);
    console.error('🔍 Error details:', {
      message: error.message,
      code: error.code,
      stack: error.stack
    });
  }
};

// Enhanced server startup with better error handling
const startServer = async () => {
  try {
    console.log('🚀 Starting AgriPulse backend server...');
    console.log('📊 Environment:', process.env.NODE_ENV || 'development');
    console.log('🔌 Port:', PORT);
    console.log('🌐 Railway deployment ready');
    
    // Start server first, then test database
    const server = app.listen(PORT, () => {
      console.log(`✅ Backend server running on port ${PORT}`);
      console.log(`🌐 Health check available at: http://localhost:${PORT}/api/health`);
      console.log(`📋 API documentation: http://localhost:${PORT}/`);
    });
    
    // Handle server errors
    server.on('error', (error) => {
      console.error('❌ Server error:', error);
      if (error.code === 'EADDRINUSE') {
        console.error('❌ Port is already in use. Please try a different port.');
      }
      process.exit(1);
    });
    
    // Test database connection after server starts (non-blocking)
    setTimeout(async () => {
      try {
        console.log('🔍 Testing database connection...');
        const testResult = await pool.query('SELECT NOW() as current_time');
        console.log('✅ Database connection successful:', testResult.rows[0]);
        
        // Setup database tables
        await setupDatabase();
      } catch (dbError) {
        console.error('⚠️ Database connection failed:', dbError.message);
        console.log('⚠️ Server will continue without database functionality');
        console.log('📝 Database error details:', {
          message: dbError.message,
          code: dbError.code
        });
      }
    }, 2000); // Wait 2 seconds before testing database
    
    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('🛑 Received SIGTERM, shutting down gracefully...');
      server.close(() => {
        console.log('✅ Server closed');
        try {
          pool.end();
        } catch (e) {
          console.log('⚠️ Database pool already closed');
        }
        process.exit(0);
      });
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    console.error('🔍 Error details:', {
      message: error.message,
      code: error.code,
      stack: error.stack
    });
    process.exit(1);
  }
};

// Start the server
startServer(); 