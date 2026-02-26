#!/usr/bin/env node

import fetch from 'node-fetch';

const RAILWAY_URL = process.env.RAILWAY_URL || 'https://your-app.railway.app';

console.log('🔍 Verifying Railway deployment...');
console.log('🌐 Testing URL:', RAILWAY_URL);

const testEndpoints = [
  { path: '/', name: 'Root endpoint' },
  { path: '/api/health', name: 'Health check' },
  { path: '/api/weather?lat=40.7128&lon=-74.0060', name: 'Weather API' },
  { path: '/api/flood?lat=40.7128&lon=-74.0060', name: 'Flood API' }
];

async function testEndpoint(path, name) {
  try {
    console.log(`\n🔍 Testing ${name}...`);
    const response = await fetch(`${RAILWAY_URL}${path}`);
    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ ${name}: SUCCESS`);
      console.log(`   Status: ${response.status}`);
      console.log(`   Response:`, JSON.stringify(data, null, 2).substring(0, 200) + '...');
    } else {
      console.log(`❌ ${name}: FAILED`);
      console.log(`   Status: ${response.status}`);
      console.log(`   Error:`, data);
    }
  } catch (error) {
    console.log(`❌ ${name}: ERROR`);
    console.log(`   Error: ${error.message}`);
  }
}

async function runTests() {
  console.log('🚀 Starting Railway deployment verification...\n');
  
  for (const endpoint of testEndpoints) {
    await testEndpoint(endpoint.path, endpoint.name);
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n🎉 Railway deployment verification completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Update your frontend to use the Railway backend URL');
  console.log('2. Test all API endpoints from your frontend');
  console.log('3. Monitor the Railway dashboard for any issues');
}

runTests().catch(console.error);
