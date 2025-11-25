#!/bin/bash
# Deploy Yoru Majo Backend to Google Cloud Run
# Usage: ./deploy.sh

set -e

# Load .env file if it exists and variables aren't already set
if [ -f .env ]; then
    echo "Loading environment variables from .env file..."
    export $(grep -v '^#' .env | grep -v '^$' | xargs)
fi

# Configuration
PROJECT_ID="${GOOGLE_PROJECT_ID}"
SERVICE_NAME="yoru-majo-backend"
REGION="europe-west1"

# Check if PROJECT_ID is set
if [ -z "$PROJECT_ID" ]; then
    echo "Error: GOOGLE_PROJECT_ID environment variable is not set"
    echo "Please set it in .env file or export it manually"
    exit 1
fi

# Check if required API keys are set
if [ -z "$GEMINI_API_KEY" ]; then
    echo "Warning: GEMINI_API_KEY is not set"
fi

if [ -z "$ELEVENLABS_API_KEY" ]; then
    echo "Warning: ELEVENLABS_API_KEY is not set"
fi

echo "Deploying ${SERVICE_NAME} to Cloud Run..."
echo "Project: ${PROJECT_ID}"
echo "Region: ${REGION}"

# Deploy to Cloud Run
gcloud run deploy ${SERVICE_NAME} \
  --source . \
  --region=${REGION} \
  --allow-unauthenticated \
  --max-instances=5 \
  --concurrency=2 \
  --timeout=30s \
  --set-env-vars="GEMINI_API_KEY=${GEMINI_API_KEY},GOOGLE_PROJECT_ID=${PROJECT_ID},ELEVENLABS_API_KEY=${ELEVENLABS_API_KEY}" \
  --project=${PROJECT_ID}

echo "Deployment complete!"
echo "Service URL:"
gcloud run services describe ${SERVICE_NAME} --region=${REGION} --format='value(status.url)' --project=${PROJECT_ID}
