# AgriNexus Africa

A comprehensive agriculture advisory platform. Backend API built with Node.js, Express, and PostgreSQL, deployed on Railway.

## 🚀 Quick Deploy to Railway

### Prerequisites
- Railway account ([railway.app](https://railway.app))
- GitHub repository with this code

### Deployment Steps

1. **Fork/Clone this repository**
2. **Create Railway Project**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository

3. **Add PostgreSQL Database**
   - In Railway dashboard, click "New"
   - Select "Database" → "PostgreSQL"
   - Railway will auto-provision the database

4. **Configure Environment Variables**
   Add these in Railway project Variables tab:
   ```
   NODE_ENV=production
   PORT=8080
   JWT_SECRET=your-super-secret-jwt-key-2024
   CORS_ORIGIN=https://your-frontend-app.vercel.app
   ```

5. **Deploy**
   - Railway will auto-deploy on git push
   - Monitor deployment logs in Railway dashboard

## 📋 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API documentation |
| `/api/health` | GET | Health check |
| `/api/weather` | GET | Weather forecast |
| `/api/flood` | GET | Flood forecast |
| `/api/deforestation` | GET | Deforestation data |
| `/api/soil` | GET | Soil type data |
| `/api/geocode` | GET | Location geocoding |
| `/api/crophealth` | POST | Crop health analysis |

### Example Usage

```bash
# Health check
curl https://your-app.railway.app/api/health

# Weather forecast
curl "https://your-app.railway.app/api/weather?lat=40.7128&lon=-74.0060"

# Flood forecast
curl "https://your-app.railway.app/api/flood?lat=40.7128&lon=-74.0060"
```

## 🔧 Configuration Files

- **`railway.json`**: Railway deployment configuration
- **`package.json`**: Node.js project configuration
- **`Dockerfile`**: Container configuration (optional)
- **`.railwayignore`**: Files excluded from deployment

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev:full

# Start backend only
npm run server
```

## 📊 Environment Variables

### Required (Railway auto-adds PostgreSQL ones)
- `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` - Database connection
- `NODE_ENV` - Environment (production/development)
- `PORT` - Server port (Railway sets this)
- `JWT_SECRET` - JWT signing secret
- `CORS_ORIGIN` - Frontend URL for CORS

### Optional
- `VTE_GROQ_API` - Groq API key
- `RATE_LIMIT_WINDOW_MS` - Rate limiting window
- `RATE_LIMIT_MAX_REQUESTS` - Rate limiting max requests

## 🔍 Troubleshooting

### Common Issues

1. **Module Import Errors**
   - Ensure `"type": "module"` in package.json
   - Use ES6 import syntax

2. **Database Connection Issues**
   - Check PostgreSQL environment variables
   - Verify database is running in Railway

3. **CORS Issues**
   - Update `CORS_ORIGIN` to match frontend URL
   - Check frontend API calls

### Verification

Use the verification script after deployment:
```bash
# Set your Railway URL
export RAILWAY_URL=https://your-app.railway.app

# Run verification
node verify-railway.js
```

## 📚 Documentation

- [Railway Deployment Guide](RAILWAY_DEPLOYMENT_GUIDE.md)
- [Railway Documentation](https://docs.railway.app)
- [Environment Variables Template](railway.env.example)

## 🏗️ Architecture

- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Railway managed)
- **Authentication**: JWT
- **File Upload**: Multer
- **CORS**: Express CORS middleware
- **Validation**: Express Validator

## 📈 Monitoring

- Railway dashboard for deployment logs
- Health check endpoint: `/api/health`
- Database connection monitoring in logs

## 🔐 Security

- CORS configuration for production
- Rate limiting
- Input validation
- JWT authentication (when enabled)
- Helmet security headers

## 📞 Support

For deployment issues:
1. Check Railway deployment logs
2. Verify environment variables
3. Test endpoints with curl/Postman
4. Review [Railway Deployment Guide](RAILWAY_DEPLOYMENT_GUIDE.md) 