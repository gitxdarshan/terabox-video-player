# 🚀 Netlify Deployment Guide

## Quick Deploy (Easiest Way)

### Option 1: Drag & Drop Deploy

1. Go to [Netlify](https://app.netlify.com/)
2. Sign up/Login
3. Drag the entire `terabox` folder onto Netlify
4. Done! ✨

### Option 2: Git Deploy (Recommended)

#### Step 1: Create GitHub Repository

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Terabox Video Player"

# Create repo on GitHub and push
git remote add origin YOUR_GITHUB_REPO_URL
git branch -M main
git push -u origin main
```

#### Step 2: Deploy on Netlify

1. Go to [Netlify](https://app.netlify.com/)
2. Click "New site from Git"
3. Choose GitHub
4. Select your repository
5. Build settings (should be auto-detected):
   - **Build command:** (leave empty)
   - **Publish directory:** `.`
6. Click "Deploy site"

## Files Required for Netlify

✅ All these files are already created:

- `index.html` - Main HTML file
- `style.css` - Styles
- `script-production.js` - Production JavaScript
- `netlify.toml` - Netlify configuration
- `netlify/functions/fetch.js` - API proxy function
- `netlify/functions/proxy.js` - Media proxy function
- `.gitignore` - Git ignore rules

## Environment Setup

No environment variables needed! Everything works out of the box.

## After Deployment

1. **Copy your Netlify URL** (e.g., `https://your-site.netlify.app`)
2. **Test the site** with a Terabox URL
3. **Optional:** Set up custom domain in Netlify settings

## Custom Domain (Optional)

1. Go to Site settings > Domain management
2. Click "Add custom domain"
3. Follow the instructions to configure DNS

## Troubleshooting

### Functions Not Working?

Check Netlify Functions logs:
1. Go to your site dashboard
2. Click "Functions" tab
3. View logs for errors

### CORS Issues?

The functions are configured to handle CORS automatically via `netlify.toml`

### Video Not Playing?

1. Check browser console for errors
2. Verify the Terabox URL is valid
3. Try a different browser

## Free Tier Limits

Netlify Free Tier includes:
- ✅ 100GB bandwidth/month
- ✅ 300 build minutes/month
- ✅ 125k function requests/month
- ✅ SSL certificate (HTTPS)

This is more than enough for personal use!

## Local Testing with Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Run locally with functions
netlify dev

# Access at http://localhost:8888
```

## Continuous Deployment

Once connected to Git:
- Every push to `main` branch = Auto deploy
- Netlify builds and deploys automatically
- Zero downtime deployments

## Support

Issues? Check:
1. Netlify deploy logs
2. Browser console
3. Function logs in Netlify dashboard

---

Made with ❤️ for Terabox streaming
