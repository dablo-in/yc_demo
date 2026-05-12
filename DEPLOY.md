# Deploy Demo EHR to Vercel

## Quick Deploy (5 minutes)

```bash
cd demo/epic-ehr-simulator

# Install Vercel CLI if needed
npm install -g vercel

# Login to Vercel (first time only)
vercel login

# Deploy to production
vercel --prod

# Follow prompts:
# - Set up and deploy? Y
# - Which scope? (your account)
# - Link to existing project? N
# - Project name? senier-demo-ehr
# - Directory? ./
# - Override settings? N
```

## Expected Output

```
✓ Production: https://senier-demo-ehr.vercel.app [copied]
```

## Test Deployment

```bash
curl -I https://senier-demo-ehr.vercel.app

# Should return: HTTP/2 200
```

## Update Extension with Production URL

After deployment, update:
1. `extension/manifest.json` - Add Vercel URL to content_scripts matches
2. `extension/src/shared/config.ts` - Set production demo URL

## Alternative: GitHub Pages (Free)

```bash
# 1. Create GitHub repo: senier-demo-ehr
# 2. Push demo files
# 3. Enable Pages in repo settings
# 4. URL: https://[username].github.io/senier-demo-ehr
```

## For YC Demo

Once deployed, YC visits:
- **https://senier-demo-ehr.vercel.app**
- Installs extension
- Extension detects AI note
- Clicks "Verify"
