# Vercel Quick Start Guide

## 🚀 Fast Deployment (5 minutes)

### 1. Push to GitHub
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

### 2. Deploy to Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. **Add these environment variables**:
   ```
   SUPABASE_URL=https://hupomziupxpbrtrjsmwi.supabase.co
   NEXT_PUBLIC_SUPABASE_URL=https://hupomziupxpbrtrjsmwi.supabase.co
   SUPABASE_ANON_KEY=sb_publishable_PPP2Nr3UC12TVqwsCQWhtg_fl-2-dA1
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_PPP2Nr3UC12TVqwsCQWhtg_fl-2-dA1
   SUPABASE_SERVICE_KEY=sb_secret_gvsA9hN50RkWsrxBqp_S-w_enjTOQXm
   ```
4. Click "Deploy"

### 3. Test Connection
Visit: `https://YOUR_PROJECT.vercel.app/api/test-supabase`

Should return: `{"success": true, "message": "Supabase connection successful!"}`

## ✅ Environment Variables Checklist

Add these in Vercel → Settings → Environment Variables:

- [ ] `SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `SUPABASE_ANON_KEY`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_KEY`

**Important**: After adding variables, redeploy!

## 🔍 Quick Troubleshooting

**Build fails?**
- Check all env vars are set
- Review build logs in Vercel dashboard

**Supabase not working?**
- Visit `/api/test-supabase` endpoint
- Check browser console for errors
- Verify env vars are set for "Production"

**Site not loading?**
- Check deployment status
- Review function logs
- Verify build completed successfully

## 📝 Full Guide

See `DEPLOYMENT.md` for detailed instructions.

