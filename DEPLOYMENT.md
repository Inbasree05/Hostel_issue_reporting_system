# Deployment Guide - HostelHub MERN Stack

## Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database backed up
- [ ] API documentation updated
- [ ] Frontend build tested locally
- [ ] Security review completed
- [ ] CORS properly configured
- [ ] JWT secret is strong and unique

---

## Backend Deployment

### Option 1: Heroku

1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Add MongoDB URI: `heroku config:set MONGODB_URI=your_atlas_uri`
5. Add other env vars: `heroku config:set JWT_SECRET=your_secret`
6. Deploy: `git push heroku main`

### Option 2: Railway.app

1. Sign up at [railway.app](https://railway.app)
2. Create new project
3. Connect GitHub repository
4. Add environment variables in dashboard
5. Deploy automatically on push

### Option 3: Render

1. Sign up at [render.com](https://render.com)
2. Create new Web Service
3. Connect GitHub repo
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables
7. Deploy

### Option 4: AWS EC2

1. Launch EC2 instance (Ubuntu)
2. SSH into instance
3. Install Node.js and MongoDB
4. Clone repository
5. Install dependencies: `npm install`
6. Set environment variables
7. Start server: `npm start`
8. Use PM2 for process management: `pm2 start src/server.js`

### Backend Environment Variables

```
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/hostel_management
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
NODE_ENV=production
```

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import GitHub repository
5. Select `frontend` folder as root
6. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-backend-api.com/api
   ```
7. Deploy!

### Option 2: Netlify

1. Push code to GitHub
2. Connect repository on [netlify.com](https://netlify.com)
3. Set build command: `npm run build`
4. Set publish directory: `build`
5. Add environment variables
6. Deploy

### Option 3: GitHub Pages

1. Update `package.json`:
   ```json
   "homepage": "https://yourusername.github.io/smart_hostel_new"
   ```

2. Install gh-pages:
   ```bash
   npm install --save-dev gh-pages
   ```

3. Add scripts:
   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d build"
   ```

4. Deploy: `npm run deploy`

### Option 4: Custom Server (AWS, DigitalOcean, Linode)

1. Build frontend: `npm run build`
2. Upload `build` folder to server
3. Configure nginx/apache to serve frontend
4. Point domain to server
5. Set REACT_APP_API_URL environment variable

### Frontend Environment Variables

```
REACT_APP_API_URL=https://api.yourapp.com/api
```

---

## Database Deployment

### MongoDB Atlas (Recommended)

1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster
3. Create database user
4. Get connection string
5. Update MONGODB_URI in backend
6. Allow IP address in network access

### Self-Hosted MongoDB

1. Install MongoDB on production server
2. Configure security:
   ```bash
   # Enable authentication
   # Create admin user
   # Set firewall rules
   ```
3. Regular backups:
   ```bash
   mongodump --uri "mongodb://..." --out ./backups
   ```

---

## Production Checklist

### Security
- [ ] Change all default passwords
- [ ] Use HTTPS/SSL certificate
- [ ] Configure CORS for production domain only
- [ ] Implement rate limiting
- [ ] Use strong JWT secret (32+ characters)
- [ ] Set secure HTTP headers
- [ ] Enable database authentication
- [ ] Use environment variables for secrets

### Performance
- [ ] Enable gzip compression
- [ ] Configure CDN for static assets
- [ ] Implement database indexing
- [ ] Use caching strategies
- [ ] Monitor API response times
- [ ] Optimize database queries

### Monitoring
- [ ] Set up error logging (Sentry, LogRocket)
- [ ] Monitor uptime (UptimeRobot)
- [ ] Track performance metrics
- [ ] Monitor database usage
- [ ] Set up alerts

### Backups
- [ ] Daily database backups
- [ ] Test restore procedures
- [ ] Monitor backup storage
- [ ] Document recovery process

---

## Domain & SSL Setup

### Using Vercel/Netlify
1. Go to project settings
2. Add custom domain
3. Update DNS records
4. SSL automatically configured

### Using Custom Server
1. Purchase domain (GoDaddy, Namecheap)
2. Point to server IP
3. Install SSL certificate:
   ```bash
   # Using Let's Encrypt
   sudo apt-get install certbot
   sudo certbot certonly --standalone -d yourdomain.com
   ```
4. Configure nginx/apache to use certificate

---

## Continuous Deployment (CI/CD)

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Railway
        run: |
          npm install -g railway
          railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## Post-Deployment

### Testing
1. Test all authentication flows
2. Verify role-based access
3. Test issue creation and tracking
4. Check email notifications
5. Verify file uploads

### Monitoring
1. Monitor error logs
2. Track API performance
3. Watch database usage
4. Monitor server resources

### Maintenance
1. Regular security updates
2. Database optimization
3. Log rotation
4. Backup verification

---

## Troubleshooting

### Issue: Database connection timeout
- Check MongoDB connection string
- Verify network access whitelist
- Check database credentials

### Issue: CORS errors in production
- Verify backend CORS configuration
- Check frontend API URL
- Ensure protocols match (http/https)

### Issue: Slow API responses
- Check database indexes
- Review API queries
- Implement caching
- Scale database/server

### Issue: High memory usage
- Check for memory leaks
- Implement pagination
- Optimize database queries
- Review large operations

---

## Cost Estimation

### Free Tier Options
- Frontend: Vercel (free)
- Backend: Railway/Render free tier
- Database: MongoDB Atlas free tier
- **Total: $0/month**

### Affordable Production
- Frontend: Vercel (~$20/month)
- Backend: Railway/Render (~$10-20/month)
- Database: MongoDB Atlas ($57/month)
- **Total: ~$100/month**

### Enterprise Scale
- Frontend: AWS CloudFront CDN ($10-50/month)
- Backend: AWS EC2 t3.medium ($30/month)
- Database: MongoDB Atlas dedicated ($500+/month)
- **Total: $600+/month**

---

## Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com)
- [Railway Documentation](https://docs.railway.app)
- [MongoDB Atlas Guide](https://docs.atlas.mongodb.com)
- [Security Best Practices](https://owasp.org)

---

**Your application is world-ready! 🚀**
