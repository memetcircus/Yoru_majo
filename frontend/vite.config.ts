import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    // Bundle size optimizations
    rollupOptions: {
      output: {
        // Code splitting by screen components
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-state': ['zustand'],
          'vendor-audio': ['howler'],
          'vendor-http': ['axios'],
          
          // Screen chunks (lazy loaded)
          'screen-splash': ['./src/components/screens/SplashScreen.tsx'],
          'screen-mirror': ['./src/components/screens/MirrorRoundScreen.tsx'],
          'screen-transition': ['./src/components/screens/TransitionScreen.tsx'],
          'screen-interpretation': ['./src/components/screens/InterpretationScreen.tsx'],
          'screen-omen': ['./src/components/screens/FinalOmenScreen.tsx'],
          
          // Effects chunk (used across screens)
          'effects': [
            './src/components/effects/FlashEffect.tsx',
            './src/components/effects/SparkTrail.tsx',
            './src/components/effects/MirrorCracks.tsx',
            './src/components/effects/WitchSilhouette.tsx',
          ],
        },
      },
    },
    // Minification and compression
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info'], // Remove specific console methods
      },
    },
    // Chunk size warnings
    chunkSizeWarningLimit: 500, // Warn if chunk exceeds 500kb
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
