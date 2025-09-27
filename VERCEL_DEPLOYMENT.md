# 🚀 Vercel Deployment Guide for EspritVerse Frontend

## 📋 Prerequisites

1. **Railway Backend Deployed** - Your Django backend must be running on Railway
2. **GitHub Repository** - Your frontend code must be in a GitHub repository
3. **Vercel Account** - Sign up at [vercel.com](https://vercel.com)

## 🔧 Step 1: Get Your Railway Backend URL

1. **Go to your Railway dashboard**
2. **Click on your Django service**
3. **Copy your domain** (it will look like `https://espritverse-production.up.railway.app`)
4. **Your API base URL will be:** `https://your-domain.railway.app/api`

## 🚀 Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

1. **Go to [vercel.com](https://vercel.com)**
2. **Sign up/Login** with your GitHub account
3. **Click "New Project"**
4. **Import your repository** (select the `espritverse_frontend` folder or the entire repo)
5. **Configure the project:**
   - **Framework Preset:** Next.js
   - **Root Directory:** `espritverse_frontend` (if deploying from root repo)
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
   - **Install Command:** `npm install`

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to frontend directory
cd espritverse_frontend

# Deploy
vercel

# Follow the prompts:
# - Link to existing project? No
# - Project name: espritverse-frontend
# - Directory: ./
# - Override settings? No
```

## ⚙️ Step 3: Configure Environment Variables

### In Vercel Dashboard:

1. **Go to your project dashboard**
2. **Click "Settings" tab**
3. **Click "Environment Variables"**
4. **Add the following variable:**

```
Name: NEXT_PUBLIC_API_BASE
Value: https://your-railway-domain.railway.app/api
```

**Example:**
```
Name: NEXT_PUBLIC_API_BASE
Value: https://espritverse-production.up.railway.app/api
```

### For Local Development:

1. **Create `.env.local` file** in `espritverse_frontend/` directory
2. **Add the same variable:**

```bash
NEXT_PUBLIC_API_BASE=https://your-railway-domain.railway.app/api
```

## 🔄 Step 4: Redeploy After Adding Environment Variables

1. **After adding environment variables, redeploy:**
   - **Vercel Dashboard:** Click "Deployments" → "Redeploy"
   - **Vercel CLI:** Run `vercel --prod`

## 🎯 Step 5: Update Railway CORS Settings

1. **Go to your Railway dashboard**
2. **Click on your Django service**
3. **Go to "Variables" tab**
4. **Update these variables:**

```
CORS_ALLOWED_ORIGINS=https://your-vercel-domain.vercel.app
ALLOWED_HOSTS=your-railway-domain.railway.app
```

**Example:**
```
CORS_ALLOWED_ORIGINS=https://espritverse-frontend.vercel.app
ALLOWED_HOSTS=espritverse-production.up.railway.app
```

5. **Redeploy your Railway service** after updating CORS settings

## ✅ Step 6: Test Your Deployment

1. **Visit your Vercel domain** (e.g., `https://espritverse-frontend.vercel.app`)
2. **Test the following:**
   - ✅ Home page loads
   - ✅ Login/Register works
   - ✅ Posts load from backend
   - ✅ AI content moderation works
   - ✅ All features function properly

## 🔍 Troubleshooting

### Common Issues:

1. **CORS Errors:**
   - Make sure `CORS_ALLOWED_ORIGINS` in Railway includes your Vercel domain
   - Check that the domain is exactly correct (including `https://`)

2. **API Connection Issues:**
   - Verify `NEXT_PUBLIC_API_BASE` is set correctly
   - Check that your Railway backend is running
   - Test the API directly: `https://your-railway-domain.railway.app/api/`

3. **Build Failures:**
   - Check Vercel build logs
   - Ensure all dependencies are in `package.json`
   - Verify TypeScript compilation

4. **Environment Variables Not Working:**
   - Make sure variable names start with `NEXT_PUBLIC_`
   - Redeploy after adding environment variables
   - Check variable values for typos

## 📱 Final Configuration

After successful deployment, you should have:

- ✅ **Frontend:** `https://your-app.vercel.app`
- ✅ **Backend:** `https://your-app.railway.app`
- ✅ **API:** `https://your-app.railway.app/api`
- ✅ **Admin:** `https://your-app.railway.app/admin`

## 🎉 You're Done!

Your EspritVerse application is now fully deployed with:
- **Frontend on Vercel** (free plan)
- **Backend on Railway** (free plan)
- **PostgreSQL database** (Railway)
- **AI content moderation** (Gemini)
- **Full social media features**

Share your app with the world! 🌍
