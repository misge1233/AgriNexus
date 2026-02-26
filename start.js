#!/usr/bin/env node

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

console.log('🚀 Starting AgriPulse Backend API...');
console.log('📊 Environment:', process.env.NODE_ENV || 'development');
console.log('🔌 Port:', process.env.PORT || 8080);
console.log('🌐 Railway deployment ready');

// Import and start the server
import('./backend/server.js').then(() => {
  console.log('✅ Server started successfully');
}).catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
