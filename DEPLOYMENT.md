# Vercel Deployment Guide

## Step-by-Step Deployment Instructions

### Prerequisites
- GitHub account (or GitLab/Bitbucket)
- Vercel account (sign up at https://vercel.com)
- Your Next.js app ready to deploy

### Step 1: Push Your Code to GitHub

1. **Initialize Git repository** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit - ready for deployment"
   ```

2. **Create a new repository on GitHub**:
   - Go to https://github.com/new
   - Name it (e.g., `lennys-product-taste-community`)
   - Don't initialize with README (you already have code)
   - Click "Create repository"

3. **Push your code**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy to Vercel

1. **Sign in to Vercel**:
   - Go to https://vercel.com
   - Sign in with GitHub (recommended for easy integration)

2. **Import your project**:
   - Click "Add New..." → "Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure your project**:
   - **Framework Preset**: Next.js (should auto-detect)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
   - **Install Command**: `npm install` (default)

4. **Add Environment Variables** (see Step 3 below)

5. **Deploy**:
   - Click "Deploy"
   - Wait for build to complete (usually 1-3 minutes)

### Step 3: Set Environment Variables in Vercel

#### Method 1: During Initial Deployment

1. In the "Configure Project" screen, scroll to "Environment Variables"
2. Click "Add" for each variable
3. Add the following variables:

   ```
   SUPABASE_URL=https://hupomziupxpbrtrjsmwi.supabase.co
   NEXT_PUBLIC_SUPABASE_URL=https://hupomziupxpbrtrjsmwi.supabase.co
   SUPABASE_ANON_KEY=sb_publishable_PPP2Nr3UC12TVqwsCQWhtg_fl-2-dA1
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_PPP2Nr3UC12TVqwsCQWhtg_fl-2-dA1
   SUPABASE_SERVICE_KEY=sb_secret_gvsA9hN50RkWsrxBqp_S-w_enjTOQXm
   ```

4. For each variable, select environments:
   - ✅ Production
   - ✅ Preview
   - ✅ Development (optional, for local testing)

#### Method 2: After Deployment (Project Settings)

1. Go to your project dashboard on Vercel
2. Click "Settings" → "Environment Variables"
3. Add each variable:
   - **Key**: Variable name (e.g., `SUPABASE_URL`)
   - **Value**: Variable value
   - **Environment**: Select Production, Preview, Development
4. Click "Save"
5. **Important**: After adding variables, redeploy:
   - Go to "Deployments" tab
   - Click the "..." menu on latest deployment
   - Click "Redeploy"

### Step 4: Verify Deployment

1. **Check build logs**:
   - Go to "Deployments" tab
   - Click on the latest deployment
   - Review build logs for errors

2. **Visit your site**:
   - Your site URL will be: `https://YOUR_PROJECT_NAME.vercel.app`
   - Or your custom domain if configured

3. **Test the application**:
   - Navigate to `/products` page
   - Verify the UI loads correctly
   - Test search functionality

## Testing Supabase Connection in Production

### Method 1: Browser Console Check

1. Open your deployed site: `https://YOUR_PROJECT.vercel.app/products`
2. Open browser DevTools (F12)
3. Go to "Console" tab
4. Look for any Supabase connection errors
5. Check "Network" tab for API calls to Supabase

### Method 2: Add Debug Logging (Temporary)

Add this to `src/components/ProductSearch.tsx` temporarily:

```typescript
useEffect(() => {
  async function testConnection() {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('count')
        .limit(1)
      
      if (error) {
        console.error('Supabase connection error:', error)
      } else {
        console.log('✅ Supabase connected successfully!')
      }
    } catch (err) {
      console.error('Connection test failed:', err)
    }
  }
  testConnection()
}, [])
```

### Method 3: Vercel Function Logs

1. Go to Vercel dashboard → Your project
2. Click "Functions" tab (if using API routes)
3. Check logs for any Supabase errors

### Method 4: Test with curl

```bash
curl https://YOUR_PROJECT.vercel.app/api/test-supabase
```

(You'd need to create a test API route first)

## Troubleshooting Tips

### Build Fails

**Error: "Module not found"**
- ✅ Check all imports are correct
- ✅ Ensure `node_modules` is in `.gitignore`
- ✅ Verify `package.json` has all dependencies

**Error: "Environment variable not found"**
- ✅ Add all required env vars in Vercel
- ✅ Redeploy after adding variables
- ✅ Check variable names match exactly (case-sensitive)

**Error: "Build timeout"**
- ✅ Optimize build (remove unused dependencies)
- ✅ Check for infinite loops in code
- ✅ Contact Vercel support if persistent

### Runtime Errors

**"Missing env.NEXT_PUBLIC_SUPABASE_URL"**
- ✅ Verify `NEXT_PUBLIC_SUPABASE_URL` is set in Vercel
- ✅ Check it's enabled for "Production" environment
- ✅ Redeploy after adding variable

**"Supabase connection failed"**
- ✅ Verify all Supabase env vars are set
- ✅ Check Supabase project is active
- ✅ Verify API keys are correct (not expired)
- ✅ Check Supabase dashboard for rate limits

**"CORS errors"**
- ✅ Add your Vercel domain to Supabase allowed origins
- ✅ Go to Supabase Dashboard → Settings → API
- ✅ Add `https://YOUR_PROJECT.vercel.app` to allowed origins

### Performance Issues

**Slow page loads**
- ✅ Enable Vercel Analytics
- ✅ Check image optimization
- ✅ Review bundle size
- ✅ Enable Edge Functions if needed

**API timeouts**
- ✅ Check Supabase query performance
- ✅ Add pagination to large queries
- ✅ Use Supabase indexes

### Common Issues

**Fonts not loading (Parkinsans)**
- ✅ Check Google Fonts is accessible
- ✅ Verify font import in `layout.tsx`
- ✅ Check browser console for font errors

**Styling issues**
- ✅ Verify Tailwind CSS is building correctly
- ✅ Check `globals.css` is imported
- ✅ Clear browser cache

**Products not showing**
- ✅ Check Supabase connection
- ✅ Verify data exists in database
- ✅ Check browser console for errors
- ✅ Test with hardcoded data first

## Post-Deployment Checklist

- [ ] All environment variables set in Vercel
- [ ] Build completes successfully
- [ ] Site loads without errors
- [ ] Supabase connection works
- [ ] Products page displays correctly
- [ ] Search functionality works
- [ ] Modal opens and closes properly
- [ ] Mobile responsive design works
- [ ] Fonts load correctly
- [ ] No console errors

## Quick Reference

### Vercel Dashboard URLs
- **Projects**: https://vercel.com/dashboard
- **Settings**: https://vercel.com/YOUR_PROJECT/settings
- **Environment Variables**: https://vercel.com/YOUR_PROJECT/settings/environment-variables
- **Deployments**: https://vercel.com/YOUR_PROJECT/deployments

### Supabase Dashboard
- **Project Settings**: https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api
- **Database**: https://supabase.com/dashboard/project/YOUR_PROJECT/editor
- **Logs**: https://supabase.com/dashboard/project/YOUR_PROJECT/logs

## Need Help?

- **Vercel Docs**: https://vercel.com/docs
- **Vercel Support**: https://vercel.com/support
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Deployment**: https://nextjs.org/docs/deployment

