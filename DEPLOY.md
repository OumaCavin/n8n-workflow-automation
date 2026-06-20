# Deploying to Vercel

This guide will help you deploy the n8n Workflow Automation dashboard to Vercel.

## Option 1: One-Click Deploy with Vercel CLI

### Prerequisites

1. Install Vercel CLI globally:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

### Deployment Steps

1. Navigate to the project directory:
```bash
cd n8n-workflow-automation
```

2. Deploy to Vercel:
```bash
vercel
```

3. Follow the prompts:
   - Set up and deploy? `Y`
   - Which scope? Select your account
   - Link to existing project? `N`
   - Project name? `n8n-workflow-automation`
   - Directory? `./`
   - Override settings? `N`

4. Your site will be deployed to a unique URL like: `https://n8n-workflow-automation.vercel.app`

## Option 2: GitHub Integration (Recommended for Auto-Deploys)

### Step 1: Push Code to GitHub

Your code is already on GitHub at: https://github.com/OumaCavin/n8n-workflow-automation

### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up/login
2. Click "Add New" → "Project"
3. Import your GitHub repository:
   - Find `OumaCavin/n8n-workflow-automation`
   - Click "Import"
4. Configure the project:
   - Framework Preset: **"Other"**
   - Root Directory: `./` (or leave as default)
   - Build Command: Leave empty
   - Output Directory: `./`
5. Click "Deploy"

Your project will be deployed and you'll receive a URL like:
`https://n8n-workflow-automation.vercel.app`

### Step 3: Set Up Auto-Deploy (Optional)

1. In your Vercel project dashboard, go to "Settings" → "Git"
2. Under "Deploy Hooks", create a webhook for GitHub Actions
3. Add the webhook URL to your GitHub repo settings for push events

Now every push to GitHub will automatically trigger a new deployment!

## Option 3: Drag and Drop

1. Go to [vercel.com/new](https://vercel.com/new)
2. Drag and drop your project folder (the entire `n8n-workflow-automation` folder)
3. Vercel will automatically detect it's a static site and deploy it

## Custom Domain Setup

### In Vercel

1. Go to your project → Settings → Domains
2. Add your custom domain (e.g., `workflows.yourdomain.com`)
3. Add the DNS records as instructed by Vercel

### DNS Configuration

Add these records to your DNS provider:

| Type  | Name | Value |
|-------|------|-------|
| CNAME | www | cname.vercel-dns.com |
| CNAME | @ | cname.vercel-dns.com |

## Environment Variables (If Needed Later)

For future enhancements, you can add environment variables:

1. Project → Settings → Environment Variables
2. Add key-value pairs as needed

## Troubleshooting

### Common Issues

1. **Build failures**: Ensure `vercel.json` is properly configured
2. **404 errors**: Check that `dashboard.html` is at the root
3. **CORS issues**: The vercel.json includes proper CORS headers for workflow JSON files

### Useful Commands

```bash
# List all deployments
vercel ls

# View deployment details
vercel inspect <deployment-url>

# Redeploy
vercel --prod

# Preview deployment
vercel
```

## Monitoring

After deployment, you can monitor:

- **Vercel Dashboard**: Real-time logs and analytics
- **Function Logs**: For any serverless functions (if added later)

## Next Steps

After deployment:

1. Test the deployed site thoroughly
2. Set up custom domain if desired
3. Enable auto-deploy for future updates
4. Share your live dashboard URL!

## Quick Reference

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Documentation**: https://vercel.com/docs
- **Support**: https://vercel.com/help

---

Built by Cavin Otieno | [View on GitHub](https://github.com/OumaCavin/n8n-workflow-automation)