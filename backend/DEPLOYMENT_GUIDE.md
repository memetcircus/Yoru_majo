# Yoru Majo Backend - Deployment Guide

Complete guide for deploying the backend to Google Cloud Run.

## Prerequisites

- Google Cloud account with billing enabled
- Google Cloud SDK (`gcloud`) installed
- Project with required APIs enabled:
  - Cloud Run API
  - Cloud Build API
  - Artifact Registry API
  - Firestore API (if using Firestore)
  - Vertex AI API (for Gemini)

## Pre-Deployment Checklist

### 1. Complete Implementation

- [ ] Implement LLM integration in `hooks/clients.py`
- [ ] Add Firestore persistence in `main.py`
- [ ] Add error handling
- [ ] Test locally with `python test_api.py`
- [ ] Verify all environment variables are set

### 2. Get API Keys

- [ ] **Gemini API Key**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)
- [ ] **Google Project ID**: Your GCP project ID
- [ ] **ElevenLabs API Key**: Get from [ElevenLabs](https://elevenlabs.io/)

### 3. Configure Project

```bash
# Set your project ID
export GOOGLE_PROJECT_ID="your-project-id"
gcloud config set project $GOOGLE_PROJECT_ID

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable artifactregistry.googleapis.com
gcloud services enable firestore.googleapis.com
gcloud services enable aiplatform.googleapis.com
```

## Deployment Methods

### Method 1: Automated Deployment (Recommended)

#### Step 1: Set Environment Variables

```bash
export GOOGLE_PROJECT_ID="your-project-id"
export GEMINI_API_KEY="your-gemini-key"
export ELEVENLABS_API_KEY="your-elevenlabs-key"
```

#### Step 2: Run Deployment Script

```bash
cd backend
chmod +x deploy.sh
./deploy.sh
```

The script will:
1. Build the container image
2. Deploy to Cloud Run
3. Set environment variables
4. Configure service settings
5. Output the service URL

#### Step 3: Verify Deployment

```bash
# Get service URL
SERVICE_URL=$(gcloud run services describe yoru-majo-backend \
  --region=europe-west1 \
  --format='value(status.url)')

# Test health check
curl $SERVICE_URL/

# Expected response:
# {"service":"Yoru Majo Game Core","version":"0.2.0","status":"running"}
```

---

### Method 2: Manual Deployment

#### Step 1: Build Container

```bash
cd backend

# Build using Cloud Build
gcloud builds submit --tag gcr.io/$GOOGLE_PROJECT_ID/yoru-majo-backend
```

#### Step 2: Deploy to Cloud Run

```bash
gcloud run deploy yoru-majo-backend \
  --image gcr.io/$GOOGLE_PROJECT_ID/yoru-majo-backend \
  --region=europe-west1 \
  --platform=managed \
  --allow-unauthenticated \
  --max-instances=5 \
  --concurrency=2 \
  --timeout=30s \
  --memory=512Mi \
  --set-env-vars="GEMINI_API_KEY=$GEMINI_API_KEY,GOOGLE_PROJECT_ID=$GOOGLE_PROJECT_ID,ELEVENLABS_API_KEY=$ELEVENLABS_API_KEY"
```

#### Step 3: Verify Deployment

```bash
# Get service URL
gcloud run services describe yoru-majo-backend \
  --region=europe-west1 \
  --format='value(status.url)'

# Test
curl https://yoru-majo-backend-[hash]-ew.a.run.app/
```

---

### Method 3: Using Dockerfile Locally

#### Step 1: Build Image

```bash
cd backend
docker build -t yoru-majo-backend .
```

#### Step 2: Test Locally

```bash
docker run -p 8080:8080 \
  -e GEMINI_API_KEY=$GEMINI_API_KEY \
  -e GOOGLE_PROJECT_ID=$GOOGLE_PROJECT_ID \
  -e ELEVENLABS_API_KEY=$ELEVENLABS_API_KEY \
  yoru-majo-backend
```

#### Step 3: Push to Container Registry

```bash
# Tag image
docker tag yoru-majo-backend gcr.io/$GOOGLE_PROJECT_ID/yoru-majo-backend

# Push to GCR
docker push gcr.io/$GOOGLE_PROJECT_ID/yoru-majo-backend
```

#### Step 4: Deploy to Cloud Run

```bash
gcloud run deploy yoru-majo-backend \
  --image gcr.io/$GOOGLE_PROJECT_ID/yoru-majo-backend \
  --region=europe-west1 \
  --allow-unauthenticated
```

---

## Configuration Options

### Environment Variables

```bash
# Required
GEMINI_API_KEY=your_key
GOOGLE_PROJECT_ID=your_project
ELEVENLABS_API_KEY=your_key

# Optional
PORT=8080
FIRESTORE_COLLECTION=sessions
SESSION_TTL_MINUTES=60
LOG_LEVEL=INFO
```

### Cloud Run Settings

```bash
# Basic settings
--region=europe-west1           # Deployment region
--allow-unauthenticated         # Public access
--platform=managed              # Fully managed

# Resource limits
--max-instances=5               # Max concurrent instances
--min-instances=0               # Min instances (0 = scale to zero)
--concurrency=2                 # Requests per instance
--timeout=30s                   # Request timeout
--memory=512Mi                  # Memory per instance
--cpu=1                         # CPU per instance

# Networking
--vpc-connector=your-connector  # VPC connector (if needed)
--ingress=all                   # Allow all traffic
```

### Custom Domain (Optional)

```bash
# Map custom domain
gcloud run domain-mappings create \
  --service=yoru-majo-backend \
  --domain=api.yourdomain.com \
  --region=europe-west1
```

---

## Post-Deployment

### 1. Test All Endpoints

```bash
SERVICE_URL="https://yoru-majo-backend-[hash]-ew.a.run.app"

# Health check
curl $SERVICE_URL/

# Start session
curl -X POST $SERVICE_URL/api/session/start \
  -H "Content-Type: application/json" \
  -d '{"mode": "normal"}'

# Get session (replace SESSION_ID)
curl $SERVICE_URL/api/session/SESSION_ID
```

### 2. Configure Frontend

Update your frontend to use the new backend URL:

```javascript
// frontend/src/config.js
export const API_BASE_URL = "https://yoru-majo-backend-[hash]-ew.a.run.app";
```

### 3. Set Up Monitoring

```bash
# View logs
gcloud run logs read yoru-majo-backend \
  --region=europe-west1 \
  --limit=50

# Stream logs
gcloud run logs tail yoru-majo-backend \
  --region=europe-west1
```

### 4. Configure Alerts

Create alerts in Cloud Monitoring:
- Error rate > 5%
- Latency p95 > 5s
- Instance count > 4

---

## Updating the Service

### Quick Update

```bash
cd backend
./deploy.sh
```

### Update Environment Variables Only

```bash
gcloud run services update yoru-majo-backend \
  --region=europe-west1 \
  --set-env-vars="GEMINI_API_KEY=$NEW_KEY"
```

### Update Resource Limits

```bash
gcloud run services update yoru-majo-backend \
  --region=europe-west1 \
  --max-instances=10 \
  --memory=1Gi
```

### Rollback to Previous Version

```bash
# List revisions
gcloud run revisions list \
  --service=yoru-majo-backend \
  --region=europe-west1

# Rollback to specific revision
gcloud run services update-traffic yoru-majo-backend \
  --region=europe-west1 \
  --to-revisions=yoru-majo-backend-00001-abc=100
```

---

## Troubleshooting

### Deployment Fails

**Error**: "Permission denied"
```bash
# Grant Cloud Build permissions
gcloud projects add-iam-policy-binding $GOOGLE_PROJECT_ID \
  --member=serviceAccount:PROJECT_NUMBER@cloudbuild.gserviceaccount.com \
  --role=roles/run.admin
```

**Error**: "API not enabled"
```bash
# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

### Service Not Responding

**Check logs:**
```bash
gcloud run logs read yoru-majo-backend \
  --region=europe-west1 \
  --limit=100
```

**Check service status:**
```bash
gcloud run services describe yoru-majo-backend \
  --region=europe-west1
```

**Common issues:**
- Missing environment variables
- Port mismatch (must be 8080)
- Timeout too short for LLM calls
- Memory limit too low

### High Latency

**Increase resources:**
```bash
gcloud run services update yoru-majo-backend \
  --region=europe-west1 \
  --memory=1Gi \
  --cpu=2
```

**Increase timeout:**
```bash
gcloud run services update yoru-majo-backend \
  --region=europe-west1 \
  --timeout=60s
```

### Cold Start Issues

**Set minimum instances:**
```bash
gcloud run services update yoru-majo-backend \
  --region=europe-west1 \
  --min-instances=1
```

Note: This will incur costs even when idle.

---

## Cost Optimization

### Current Configuration Costs

```
Assumptions:
- 1000 requests/day
- Average 2s per request
- 512MB memory
- europe-west1 region

Estimated monthly cost: $5-10

Breakdown:
- Requests: $0.40 per million
- CPU time: $0.00002400 per vCPU-second
- Memory: $0.00000250 per GB-second
- Networking: $0.12 per GB
```

### Optimization Tips

1. **Scale to Zero**: Set `--min-instances=0` (default)
2. **Right-size Memory**: Start with 512MB, increase if needed
3. **Optimize Concurrency**: Higher = fewer instances
4. **Cache Responses**: Reduce LLM calls
5. **Use CDN**: Cache static responses

---

## Security Hardening

### 1. Restrict CORS

Update `main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://your-frontend.web.app",
        "https://your-frontend.firebaseapp.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
```

### 2. Add Authentication

```bash
# Require authentication
gcloud run services update yoru-majo-backend \
  --region=europe-west1 \
  --no-allow-unauthenticated
```

Then use Firebase Auth tokens in requests.

### 3. Add Rate Limiting

Add to `requirements.txt`:
```
slowapi==0.1.9
```

Update `main.py`:
```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.post("/api/session/start")
@limiter.limit("10/minute")
async def start_session(...):
    ...
```

### 4. Use Secret Manager

```bash
# Store secrets
echo -n "your-api-key" | gcloud secrets create gemini-api-key \
  --data-file=-

# Grant access
gcloud secrets add-iam-policy-binding gemini-api-key \
  --member=serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor

# Update service to use secrets
gcloud run services update yoru-majo-backend \
  --region=europe-west1 \
  --update-secrets=GEMINI_API_KEY=gemini-api-key:latest
```

---

## Monitoring & Logging

### View Logs

```bash
# Recent logs
gcloud run logs read yoru-majo-backend \
  --region=europe-west1 \
  --limit=50

# Stream logs
gcloud run logs tail yoru-majo-backend \
  --region=europe-west1

# Filter logs
gcloud run logs read yoru-majo-backend \
  --region=europe-west1 \
  --filter="severity>=ERROR"
```

### Metrics Dashboard

1. Go to [Cloud Console](https://console.cloud.google.com)
2. Navigate to Cloud Run → yoru-majo-backend
3. Click "Metrics" tab

Key metrics:
- Request count
- Request latency
- Container instance count
- CPU utilization
- Memory utilization

### Set Up Alerts

```bash
# Create alert policy (example)
gcloud alpha monitoring policies create \
  --notification-channels=CHANNEL_ID \
  --display-name="High Error Rate" \
  --condition-display-name="Error rate > 5%" \
  --condition-threshold-value=0.05 \
  --condition-threshold-duration=300s
```

---

## CI/CD Integration

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Cloud Run

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - uses: google-github-actions/setup-gcloud@v0
        with:
          service_account_key: ${{ secrets.GCP_SA_KEY }}
          project_id: ${{ secrets.GCP_PROJECT_ID }}
      
      - name: Deploy
        run: |
          cd backend
          gcloud run deploy yoru-majo-backend \
            --source . \
            --region=europe-west1 \
            --allow-unauthenticated \
            --set-env-vars="GEMINI_API_KEY=${{ secrets.GEMINI_API_KEY }}"
```

---

## Backup & Recovery

### Backup Firestore Data

```bash
# Export Firestore
gcloud firestore export gs://your-bucket/backups/$(date +%Y%m%d)
```

### Disaster Recovery Plan

1. **Service Down**: Rollback to previous revision
2. **Data Loss**: Restore from Firestore backup
3. **API Key Compromised**: Rotate keys immediately
4. **Region Outage**: Deploy to secondary region

---

## Production Checklist

Before going live:

- [ ] LLM integration implemented and tested
- [ ] Firestore persistence implemented
- [ ] Error handling comprehensive
- [ ] CORS restricted to frontend domain
- [ ] Rate limiting enabled
- [ ] Secrets in Secret Manager
- [ ] Monitoring dashboards configured
- [ ] Alerts set up
- [ ] Backup strategy in place
- [ ] Load testing completed
- [ ] Security audit done
- [ ] Documentation updated
- [ ] Rollback plan documented

---

## Support

For issues:
- Check logs: `gcloud run logs read yoru-majo-backend`
- Check status: `gcloud run services describe yoru-majo-backend`
- Review docs: `backend/README.md`, `backend/API_REFERENCE.md`
- Check specs: `.kiro/specs/`, `.kiro/steering/`

---

**Deployment Status**: Ready for deployment after LLM + Firestore implementation
