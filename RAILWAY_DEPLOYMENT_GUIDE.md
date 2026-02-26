# Railway Backend Deployment Guide

This guide will help you deploy the AgriNexus Africa backend API to Railway successfully.

## Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **GitHub Repository**: Your code should be in a GitHub repository
3. **PostgreSQL Database**: You'll need a PostgreSQL database (Railway provides this)

## Step 1: Create Railway Project

1. Go to [railway.app](https://railway.app) and sign in
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Railway will automatically detect the Node.js project

## Step 2: Add PostgreSQL Database

1. In your Railway project dashboard, click "New"
2. Select "Database" → "PostgreSQL"
3. Railway will automatically provision a PostgreSQL database
4. Note down the database credentials (they'll be automatically added as environment variables)

## Step 3: Configure Environment Variables

In your Railway project dashboard, go to the "Variables" tab and add these environment variables:

### Required Variables (Railway will auto-add PostgreSQL ones):
- `PGHOST` - Auto-added by Railway
- `PGPORT` - Auto-added by Railway  
- `PGDATABASE` - Auto-added by Railway
- `PGUSER` - Auto-added by Railway
- `PGPASSWORD` - Auto-added by Railway

### Additional Required Variables:
```
NODE_ENV=production
PORT=8080
JWT_SECRET=your-super-secret-jwt-key-2024
CORS_ORIGIN=https://your-frontend-app.vercel.app
```

### Optional Variables:
```
VTE_GROQ_API=your-groq-api-key
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Step 4: Deploy

1. Railway will automatically deploy when you push to your main branch
2. Or you can manually trigger a deployment from the Railway dashboard
3. Monitor the deployment logs for any issues

## Step 5: Verify Deployment

Once deployed, your API will be available at:
- **Health Check**: `https://your-app.railway.app/api/health`
- **API Documentation**: `https://your-app.railway.app/`

### Test Endpoints:

1. **Health Check**:
   ```bash
   curl https://your-app.railway.app/api/health
   ```

2. **Weather API**:
   ```bash
   curl "https://your-app.railway.app/api/weather?lat=40.7128&lon=-74.0060"
   ```

3. **Flood API**:
   ```bash
   curl "https://your-app.railway.app/api/flood?lat=40.7128&lon=-74.0060"
   ```

## Configuration Files

The deployment uses these key files:

- **`railway.json`**: Railway deployment configuration
- **`package.json`**: Node.js project configuration with `"type": "module"`
- **`Dockerfile`**: Container configuration (optional, Railway uses Nixpacks by default)
- **`.railwayignore`**: Files to exclude from deployment

## Troubleshooting

### Common Issues:

1. **Module Import Errors**:
   - Ensure `"type": "module"` is in `package.json`
   - Use ES6 import syntax throughout

2. **Database Connection Issues**:
   - Check that PostgreSQL environment variables are set
   - Verify database is running in Railway dashboard

3. **Port Issues**:
   - Railway automatically sets `PORT` environment variable
   - Server listens on `process.env.PORT || 8080`

4. **CORS Issues**:
   - Update `CORS_ORIGIN` to match your frontend URL
   - Ensure frontend is making requests to the correct backend URL

### Logs and Debugging:

1. Check Railway deployment logs in the dashboard
2. Use the health check endpoint to verify server status
3. Monitor database connection in logs

## API Endpoints

Your deployed API will have these endpoints:

- `GET /` - API documentation
- `GET /api/health` - Health check
- `GET /api/weather?lat={lat}&lon={lon}` - Weather forecast
- `GET /api/flood?lat={lat}&lon={lon}` - Flood forecast
- `GET /api/deforestation?lat={lat}&lon={lon}` - Deforestation data
- `GET /api/soil?lat={lat}&lon={lon}` - Soil type data
- `GET /api/geocode?q={location}` - Location geocoding
- `POST /api/crophealth` - Crop health analysis (with image upload)

## Frontend Integration

Update your frontend to use the Railway backend URL:

```javascript
// Replace with your Railway app URL
const API_BASE_URL = 'https://your-app.railway.app';

// Example API call
fetch(`${API_BASE_URL}/api/weather?lat=40.7128&lon=-74.0060`)
  .then(response => response.json())
  .then(data => console.log(data));
```

## Cost Optimization

- Railway offers a free tier with usage limits
- Monitor your usage in the Railway dashboard
- Consider upgrading if you exceed free tier limits

## Support

If you encounter issues:
1. Check Railway documentation: [docs.railway.app](https://docs.railway.app)
2. Review deployment logs in Railway dashboard
3. Verify environment variables are correctly set
4. Test endpoints using curl or Postman
