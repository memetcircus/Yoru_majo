# Placeholder Voice Audio

This directory should contain the placeholder witch voice audio file to save ElevenLabs API tokens during development.

## Required File

- `witch_speaking.mp3` - Pre-recorded witch voice summary (30-50 words, dark tone)

## Usage

The TTS service (`frontend/src/services/tts.service.ts`) is currently configured to use this placeholder audio instead of calling the ElevenLabs API.

## Production Deployment

Before deploying to production:

1. Uncomment the ElevenLabs API code in `tts.service.ts`
2. Comment out the placeholder audio loading code
3. Ensure `VITE_ELEVENLABS_API_KEY` is set in production environment

## Note

If the placeholder file is missing, the app will show an error when trying to play the witch voice summary. You can either:

- Add the `witch_speaking.mp3` file here
- Or temporarily disable TTS by removing the API key from `.env.local`
