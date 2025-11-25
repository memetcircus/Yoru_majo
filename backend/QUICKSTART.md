# Yoru Majo Backend - Quick Start Guide

Get the backend running in 5 minutes.

## Prerequisites

- Python 3.11+
- pip
- (Optional) Google Cloud SDK for deployment

## Local Development

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
GEMINI_API_KEY=your_key_here
GOOGLE_PROJECT_ID=your_project_id
ELEVENLABS_API_KEY=your_key_here
PORT=8080
```

### 3. Run the Server

```bash
python main.py
```

You should see:
```
INFO:     Started server process [12345]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8080
```

### 4. Test the API

In a new terminal:

```bash
# Health check
curl http://localhost:8080/

# Or run the test suite
python test_api.py
```

## Quick API Test

### Start a Session

```bash
curl -X POST http://localhost:8080/api/session/start \
  -H "Content-Type: application/json" \
  -d '{"mode": "normal"}'
```

Response:
```json
{
  "sessionId": "abc-123-def",
  "mode": "normal",
  "currentRoundIndex": 0,
  "deckId": "A",
  "cardIds": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"]
}
```

### Select Cards

```bash
# Fear card 1
curl -X POST http://localhost:8080/api/card/select/fear \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc-123-def", "roundIndex": 0, "cardId": "A1"}'

# Fear card 2
curl -X POST http://localhost:8080/api/card/select/fear \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc-123-def", "roundIndex": 0, "cardId": "A2"}'

# Closer card 1
curl -X POST http://localhost:8080/api/card/select/closer \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc-123-def", "roundIndex": 0, "cardId": "A3"}'

# Closer card 2
curl -X POST http://localhost:8080/api/card/select/closer \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc-123-def", "roundIndex": 0, "cardId": "A4"}'
```

### Complete Round

```bash
curl -X POST http://localhost:8080/api/round/complete \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "abc-123-def", "roundIndex": 0}'
```

## Cloud Run Deployment

### 1. Set Environment Variables

```bash
export GOOGLE_PROJECT_ID="your-project-id"
export GEMINI_API_KEY="your-gemini-key"
export ELEVENLABS_API_KEY="your-elevenlabs-key"
```

### 2. Deploy

```bash
chmod +x deploy.sh
./deploy.sh
```

### 3. Test Production

```bash
# Get your service URL
SERVICE_URL=$(gcloud run services describe yoru-majo-backend \
  --region=europe-west1 \
  --format='value(status.url)')

# Test health check
curl $SERVICE_URL/
```

## Common Issues

### Port Already in Use

```bash
# Kill process on port 8080
lsof -ti:8080 | xargs kill -9

# Or use a different port
PORT=8081 python main.py
```

### Missing API Keys

If you see warnings about missing API keys, the server will still run but LLM features won't work. Make sure `.env` is configured.

### Import Errors

```bash
# Make sure you're in the backend directory
cd backend

# Reinstall dependencies
pip install -r requirements.txt
```

## Next Steps

- Read `API_REFERENCE.md` for complete API documentation
- Read `IMPLEMENTATION_NOTES.md` for implementation details
- Run `python test_api.py` for automated testing
- Check `README.md` for detailed setup instructions

## Development Workflow

1. Make changes to code
2. Restart server (Ctrl+C, then `python main.py`)
3. Test with `curl` or `test_api.py`
4. Commit changes
5. Deploy with `./deploy.sh`

## Useful Commands

```bash
# Run server
python main.py

# Run tests
python test_api.py

# Check logs (local)
# Logs appear in terminal

# Check logs (Cloud Run)
gcloud run logs read yoru-majo-backend --region=europe-west1

# Deploy
./deploy.sh

# Get service URL
gcloud run services describe yoru-majo-backend \
  --region=europe-west1 \
  --format='value(status.url)'
```

## API Endpoints Summary

- `GET /` - Health check
- `POST /api/session/start` - Start session
- `POST /api/round/start` - Start round
- `POST /api/card/select/fear` - Select fear card
- `POST /api/card/select/closer` - Select closer card
- `POST /api/round/complete` - Complete round
- `POST /api/test/complete` - Complete test & analyze
- `POST /api/question/free` - Submit free question
- `GET /api/session/{id}` - Get session state

## Support

For detailed documentation:
- `README.md` - Overview and setup
- `API_REFERENCE.md` - Complete API docs
- `IMPLEMENTATION_NOTES.md` - Implementation details

For spec reference:
- `.kiro/specs/yorumajo_game_core_spec.json`
- `.kiro/specs/yorumajo_interpretation_omen_spec.json`
- `.kiro/steering/yorumajo_steering_docs.md`
