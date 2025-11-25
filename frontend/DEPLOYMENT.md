# Yoru Majo Frontend - Deployment Guide

This guide covers deploying the Yoru Majo frontend to Firebase Hosting.

## Prerequisites

1. **Firebase CLI**: Install the Firebase CLI globally
   ```bash
   npm install -g firebase-tools
   ```

2. **Firebase Project**: Create Firebase projects for staging and production
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create projects for staging and production environments

3. **Authentication**: Login to Firebase
   ```bash
   firebase login
   ```

## Configuration

### 1. Update Firebase Project IDs

Edit `frontend/.firebaserc` and replace the placeholder project IDs:

```json
{
  "projects": {
    "default": "your-project-id",
    "staging": "your-staging-project-id",
    "production": "your-production-project-id"
  }
}
```

### 2. Configure Environment Variables

Create environment-specific configuration files:

**Development** (`.env.local`):
```env
VITE_BACKEND_URL=http://localhost:8080
VITE_ELEVENLABS_API_KEY=your_dev_key
VITE_ENV=development
```

**Staging** (`.env.staging`):
```env
VITE_BACKEND_URL=https://your-staging-backend.run.app
VITE_ELEVENLABS_API_KEY=your_staging_key
VITE_ENV=staging
```

**Production** (`.env.production`):
```env
VITE_BACKEND_URL=https://your-production-backend.run.app
VITE_ELEVENLABS_API_KEY=your_production_key
VITE_ENV=production
```

> **Security Note**: Never commit `.env.staging` or `.env.production` to version control. These files are already in `.gitignore`.

## Deployment Commands

### Deploy to Staging

```bash
npm run deploy:staging
```

This command:
1. Builds the app with staging environment variables
2. Switches to the staging Firebase project
3. Deploys to Firebase Hosting

### Deploy to Production

```bash
npm run deploy:production
```

This command:
1. Builds the app with production environment variables
2. Switches to the production Firebase project
3. Deploys to Firebase Hosting

### Deploy to Default Project

```bash
npm run deploy
```

Builds with default environment and deploys to the default Firebase project.

## Build Commands

You can also build without deploying:

```bash
# Development build
npm run build

# Staging build
npm run build:staging

# Production build
npm run build:production
```

## Firebase Hosting Configuration

The `firebase.json` file configures:

- **Public Directory**: `dist` (Vite build output)
- **SPA Routing**: All routes redirect to `index.html`
- **Cache Headers**:
  - Static assets (images, audio, JS, CSS): 1 year cache with immutable flag
  - `index.html`: No cache (always fetch latest)

## Deployment Checklist

Before deploying to production:

- [ ] All tests pass (`npm test`)
- [ ] Backend API is deployed and accessible
- [ ] Environment variables are correctly configured
- [ ] Firebase project IDs are updated in `.firebaserc`
- [ ] ElevenLabs API key is valid
- [ ] Audio assets are properly loaded in `public/assets/`
- [ ] Test the staging deployment first

## Rollback

If you need to rollback a deployment:

```bash
# List previous deployments
firebase hosting:channel:list

# Rollback to a specific version
firebase hosting:rollback
```

## Monitoring

After deployment, monitor:

1. **Firebase Console**: Check hosting metrics and errors
2. **Browser Console**: Check for runtime errors
3. **Network Tab**: Verify API calls to backend
4. **Audio Playback**: Test all audio categories (BGM, voice, SFX, whispers)

## Troubleshooting

### Build Fails

- Check TypeScript errors: `npm run build`
- Verify all dependencies are installed: `npm install`

### Deployment Fails

- Verify Firebase CLI is logged in: `firebase login`
- Check project ID in `.firebaserc` matches your Firebase project
- Ensure you have deployment permissions for the project

### Environment Variables Not Working

- Vite requires `VITE_` prefix for environment variables
- Rebuild after changing environment files
- Check that the correct `.env.*` file is being used for the build mode

### Assets Not Loading

- Verify assets are in `public/assets/` directory
- Check `resources.json` manifest is correct
- Ensure cache headers are not causing issues (clear browser cache)

## Additional Resources

- [Firebase Hosting Documentation](https://firebase.google.com/docs/hosting)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Yoru Majo Backend Deployment Guide](../backend/DEPLOYMENT_GUIDE.md)
