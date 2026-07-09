# Deployment Guide

This project supports multiple deployment options. The primary deployment is via GitHub Pages (automated), with Vercel as an alternative.

## Primary: GitHub Pages (Recommended)

The project includes automated deployment via GitHub Actions. See the main README.md for setup instructions.

**Live URL:** `https://OumaCavin.github.io/n8n-workflow-automation`

## Alternative: Vercel Deployment

For Vercel deployment, use the `vercel.json` configuration included in the project.

### Quick Deploy

```bash
npm install -g vercel
vercel
```

### GitHub Integration

1. Go to [vercel.com](https://vercel.com)
2. Import `OumaCavin/n8n-workflow-automation`
3. Set Framework Preset to "Other"
4. Deploy

## Troubleshooting

1. **Build failures**: Ensure `vercel.json` is properly configured
2. **404 errors**: Check that `dashboard.html` is at the root
3. **CORS issues**: The configuration includes proper CORS headers for workflow JSON files

---

Built by Cavin Otieno | [View on GitHub](https://github.com/OumaCavin/n8n-workflow-automation)
