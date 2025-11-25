/**
 * Resource Loader Tests
 * 
 * Tests for resource loading and preloading functionality
 * 
 * Requirements: 6.6, 11.3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { resourceLoader } from './resource-loader';
import type { ResourceManifest } from '../types/resources.types';

// Mock manifest data
const mockManifest: ResourceManifest = {
  name: 'yoromajo',
  description: 'Test manifest',
  version: '0.1.0',
  resources: {
    cards: {
      basePath: 'assets/cards',
      ids: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
      filePattern: '{id}.png',
      size: { width: 1024, height: 1024 },
    },
    visuals: {
      backgrounds: {
        bathroom: 'assets/img/bg_bathroom.png',
        mirror_closeup: 'assets/img/bg_mirror.png',
      },
      effects: {
        flash: 'assets/img/effect_flash.png',
        flash_center: 'assets/img/effect_flash_center.png',
        flash_blast: 'assets/img/effect_flash_blast.png',
        flash_expand: 'assets/img/effect_flash_expand.png',
        flash_ring: 'assets/img/effect_flash_ring.png',
        flash_ring_reverse: 'assets/img/effect_flash_ring_reverse.png',
        focus_glow: 'assets/img/effect_focus_glow.png',
        spark_trail: 'assets/img/effect_spark_trail.png',
        spark_trail_reverse: 'assets/img/effect_spark_trail_reverse.png',
        burst: 'assets/img/effect_burst.png',
        witch_silhouette: 'assets/img/witch_silhouette.png',
      },
    },
    audio: {
      bgMusic: {
        main_loop: {
          file: 'assets/audio/bg/main_loop.mp3',
          weight: 2,
          durationHintSec: 45,
        },
        rainy_neon: {
          file: 'assets/audio/bg/rainy_neon.mp3',
          weight: 1,
          durationHintSec: 30,
        },
      },
      sfx: {
        card_flash: 'assets/audio/sfx/card_flash.mp3',
        whisper_1: 'assets/audio/sfx/whisper_1.mp3',
      },
      witchVoice: {
        normal: {
          basePath: 'assets/audio/voice/normal',
          categories: {
            entrance: ['entrance_01.mp3', 'entrance_02.mp3', 'entrance_03.mp3'],
            intro: ['intro_01.mp3', 'intro_02.mp3'],
          },
        },
        deep: {
          basePath: 'assets/audio/voice/deep',
          categories: {
            entrance: ['entrance_01.mp3', 'entrance_02.mp3'],
            intro: ['intro_01.mp3'],
          },
        },
      },
    },
  },
};

describe('ResourceLoader', () => {
  beforeEach(() => {
    // Clear any cached data
    resourceLoader.clearCache();

    // Mock fetch for manifest loading
    global.fetch = vi.fn((url) => {
      if (url === '/assets/yorumajo_resources.json') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockManifest),
        } as Response);
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    // Mock Image constructor for image preloading
    global.Image = class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src = '';

      constructor() {
        // Simulate successful image load after a short delay
        setTimeout(() => {
          if (this.onload) {
            this.onload();
          }
        }, 10);
      }
    } as any;

    // Mock Audio constructor for audio preloading
    global.Audio = class MockAudio {
      oncanplaythrough: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src = '';

      load() {
        // Simulate successful audio load after a short delay
        setTimeout(() => {
          if (this.oncanplaythrough) {
            this.oncanplaythrough();
          }
        }, 10);
      }
    } as any;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Manifest Loading', () => {
    it('should load manifest from public folder', async () => {
      const manifest = await resourceLoader.loadManifest();

      expect(manifest).toBeDefined();
      expect(manifest.name).toBe('yoromajo');
      expect(manifest.resources.cards).toBeDefined();
      expect(manifest.resources.audio).toBeDefined();
    });

    it('should throw error if manifest fetch fails', async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: false,
          statusText: 'Not Found',
        } as Response)
      );

      await expect(resourceLoader.loadManifest()).rejects.toThrow(
        'Failed to load manifest: Not Found'
      );
    });

    it('should return cached manifest on subsequent calls', async () => {
      const manifest1 = await resourceLoader.loadManifest();
      const manifest2 = resourceLoader.getManifest();

      expect(manifest2).toBe(manifest1);
    });
  });

  describe('Asset Preloading', () => {
    it('should preload critical assets', async () => {
      await resourceLoader.loadManifest();

      const progressUpdates: Array<{ loaded: number; total: number; message: string }> = [];
      const onProgress = (loaded: number, total: number, message: string) => {
        progressUpdates.push({ loaded, total, message });
      };

      await resourceLoader.preloadCriticalAssets(onProgress);

      // Should have received progress updates
      expect(progressUpdates.length).toBeGreaterThan(0);

      // Should have loaded entrance clips (3), BGM (1), and deck A cards (8) = 12 total
      const finalProgress = progressUpdates[progressUpdates.length - 1];
      expect(finalProgress.loaded).toBe(12);
      expect(finalProgress.total).toBe(12);
    });

    it('should track loading progress correctly', async () => {
      await resourceLoader.loadManifest();

      const progressUpdates: number[] = [];
      const onProgress = (loaded: number, total: number) => {
        progressUpdates.push(loaded);
      };

      await resourceLoader.preloadCriticalAssets(onProgress);

      // Progress should be monotonically increasing
      for (let i = 1; i < progressUpdates.length; i++) {
        expect(progressUpdates[i]).toBeGreaterThanOrEqual(progressUpdates[i - 1]);
      }

      // Final progress should equal total
      expect(progressUpdates[progressUpdates.length - 1]).toBe(12);
    });

    it('should handle asset loading failures gracefully', async () => {
      await resourceLoader.loadManifest();

      // Mock some assets to fail
      let imageLoadCount = 0;
      global.Image = class MockImage {
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        src = '';

        constructor() {
          setTimeout(() => {
            imageLoadCount++;
            // Fail every other image
            if (imageLoadCount % 2 === 0 && this.onerror) {
              this.onerror();
            } else if (this.onload) {
              this.onload();
            }
          }, 10);
        }
      } as any;

      const progressUpdates: Array<{ loaded: number; total: number }> = [];
      const onProgress = (loaded: number, total: number) => {
        progressUpdates.push({ loaded, total });
      };

      // Should not throw even with failures
      await expect(
        resourceLoader.preloadCriticalAssets(onProgress)
      ).resolves.not.toThrow();

      // Should still complete all attempts
      const finalProgress = progressUpdates[progressUpdates.length - 1];
      expect(finalProgress.loaded).toBe(finalProgress.total);
    });
  });

  describe('Property 43: Audio preloading shows progress', () => {
    /**
     * **Feature: yorumajo-frontend, Property 43: Audio preloading shows progress**
     * 
     * For any audio loading operation, the frontend should preload critical assets
     * and show progress indication.
     * 
     * **Validates: Requirements 11.3**
     */
    it('should show progress during audio preloading', async () => {
      await resourceLoader.loadManifest();

      const progressUpdates: Array<{ loaded: number; total: number; message: string }> = [];
      const onProgress = (loaded: number, total: number, message: string) => {
        progressUpdates.push({ loaded, total, message });
      };

      await resourceLoader.preloadCriticalAssets(onProgress);

      // Verify progress updates were provided
      expect(progressUpdates.length).toBeGreaterThan(0);

      // Verify progress starts at 0
      expect(progressUpdates[0].loaded).toBe(0);

      // Verify progress ends at total
      const finalUpdate = progressUpdates[progressUpdates.length - 1];
      expect(finalUpdate.loaded).toBe(finalUpdate.total);

      // Verify progress is monotonically increasing
      for (let i = 1; i < progressUpdates.length; i++) {
        expect(progressUpdates[i].loaded).toBeGreaterThanOrEqual(
          progressUpdates[i - 1].loaded
        );
      }

      // Verify messages are provided
      progressUpdates.forEach((update) => {
        expect(update.message).toBeTruthy();
        expect(typeof update.message).toBe('string');
      });

      // Verify audio assets are included in progress
      const audioMessages = progressUpdates.filter(
        (update) =>
          update.message.includes('entrance') || update.message.includes('BGM')
      );
      expect(audioMessages.length).toBeGreaterThan(0);
    });

    it('should provide progress for each asset type', async () => {
      await resourceLoader.loadManifest();

      const assetTypes = new Set<string>();
      const onProgress = (_loaded: number, _total: number, message: string) => {
        if (message.includes('entrance')) assetTypes.add('entrance');
        if (message.includes('BGM')) assetTypes.add('bgm');
        if (message.includes('card')) assetTypes.add('card');
      };

      await resourceLoader.preloadCriticalAssets(onProgress);

      // Should have progress for all three asset types
      expect(assetTypes.has('entrance')).toBe(true);
      expect(assetTypes.has('bgm')).toBe(true);
      expect(assetTypes.has('card')).toBe(true);
    });

    it('should calculate progress percentage correctly', async () => {
      await resourceLoader.loadManifest();

      const progressPercentages: number[] = [];
      const onProgress = (loaded: number, total: number) => {
        const percentage = (loaded / total) * 100;
        progressPercentages.push(percentage);
      };

      await resourceLoader.preloadCriticalAssets(onProgress);

      // First percentage should be 0 or close to it
      expect(progressPercentages[0]).toBeLessThanOrEqual(10);

      // Last percentage should be 100
      expect(progressPercentages[progressPercentages.length - 1]).toBe(100);

      // All percentages should be between 0 and 100
      progressPercentages.forEach((percentage) => {
        expect(percentage).toBeGreaterThanOrEqual(0);
        expect(percentage).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Loading Statistics', () => {
    it('should track loaded assets', async () => {
      await resourceLoader.loadManifest();
      await resourceLoader.preloadCriticalAssets();

      const stats = resourceLoader.getLoadingStats();

      expect(stats.loaded).toBe(12); // 3 entrance + 1 BGM + 8 cards
      expect(stats.urls.length).toBe(12);
    });

    it('should check if specific assets are loaded', async () => {
      await resourceLoader.loadManifest();
      await resourceLoader.preloadCriticalAssets();

      // Check if entrance voice is loaded
      const isLoaded = resourceLoader.isAssetLoaded(
        '/assets/audio/voice/normal/entrance_01.mp3'
      );
      expect(isLoaded).toBe(true);

      // Check if non-preloaded asset is not marked as loaded
      const isNotLoaded = resourceLoader.isAssetLoaded(
        '/assets/audio/voice/normal/intro_01.mp3'
      );
      expect(isNotLoaded).toBe(false);
    });

    it('should clear cache', async () => {
      await resourceLoader.loadManifest();
      await resourceLoader.preloadCriticalAssets();

      let stats = resourceLoader.getLoadingStats();
      expect(stats.loaded).toBeGreaterThan(0);

      resourceLoader.clearCache();

      stats = resourceLoader.getLoadingStats();
      expect(stats.loaded).toBe(0);
    });
  });
});
