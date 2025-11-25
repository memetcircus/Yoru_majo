// Application configuration
export const config = {
  backendUrl: import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080',
  elevenLabsApiKey: import.meta.env.VITE_ELEVENLABS_API_KEY || '',
  environment: import.meta.env.VITE_ENV || 'development',
} as const;
