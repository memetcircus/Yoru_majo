/**
 * Resource Loader Utility
 * 
 * Handles loading and preloading of game assets including:
 * - Resources manifest (resources.json)
 * - Card images
 * - Audio files (BGM, SFX, voice clips)
 * - Visual effects
 * 
 * Requirements: 6.6, 11.3
 */

import type { ResourceManifest } from '../types/resources.types';

/**
 * Load progress callback
 */
export type LoadProgressCallback = (loaded: number, total: number, message: string) => void;

/**
 * Resource loader class
 */
class ResourceLoader {
  private manifest: ResourceManifest | null = null;
  private loadedAssets: Set<string> = new Set();

  /**
   * Load the resources manifest from public folder
   * Requirement 6.6: Load all audio resources from manifest
   */
  async loadManifest(): Promise<ResourceManifest> {
    try {
      console.log('[ResourceLoader] Loading resources manifest...');
      
      const response = await fetch('/assets/yorumajo_resources.json');
      
      if (!response.ok) {
        throw new Error(`Failed to load manifest: ${response.statusText}`);
      }

      const data = await response.json();
      this.manifest = data as ResourceManifest;

      console.log('[ResourceLoader] Manifest loaded successfully');
      return this.manifest;
    } catch (error) {
      console.error('[ResourceLoader] Failed to load manifest:', error);
      throw error;
    }
  }

  /**
   * Get the loaded manifest
   */
  getManifest(): ResourceManifest | null {
    return this.manifest;
  }

  /**
   * Preload critical assets for initial game load
   * Requirement 11.3: Preload critical assets and show progress
   * 
   * Critical assets include:
   * - Entrance voice clips (for splash screen)
   * - First round BGM
   * - Card images for first round (deck A)
   */
  async preloadCriticalAssets(
    onProgress?: LoadProgressCallback
  ): Promise<void> {
    if (!this.manifest) {
      throw new Error('Manifest not loaded. Call loadManifest() first.');
    }

    console.log('[ResourceLoader] Preloading critical assets...');

    const assetsToLoad: Array<{ url: string; type: 'image' | 'audio'; name: string }> = [];

    // 1. Entrance voice clips (normal mode)
    const entranceClips = this.manifest.resources.audio.witchVoice.normal.categories.entrance || [];
    const normalBasePath = this.manifest.resources.audio.witchVoice.normal.basePath;
    
    entranceClips.forEach((clip: string) => {
      assetsToLoad.push({
        url: `/${normalBasePath}/${clip}`,
        type: 'audio',
        name: `entrance: ${clip}`,
      });
    });

    // 2. First round BGM (main_loop)
    const mainLoopBgm = this.manifest.resources.audio.bgMusic.main_loop;
    if (mainLoopBgm) {
      assetsToLoad.push({
        url: `/${mainLoopBgm.file}`,
        type: 'audio',
        name: 'BGM: main_loop',
      });
    }

    // 3. Background images
    assetsToLoad.push({
      url: '/assets/img/bg_bathroom_tokyo_night_4k.png',
      type: 'image',
      name: 'background: bathroom',
    });
    
    assetsToLoad.push({
      url: '/assets/img/bg_mirror_closeup_blur.png',
      type: 'image',
      name: 'background: mirror closeup',
    });

    // 4. Card images for ALL decks (A-F: all 48 cards for deep mode)
    const allCards = this.manifest.resources.cards.ids; // Load all cards, not just deck A
    const cardBasePath = this.manifest.resources.cards.basePath;
    const cardPattern = this.manifest.resources.cards.filePattern;

    allCards.forEach((cardId: string) => {
      const fileName = cardPattern.replace('{id}', cardId);
      assetsToLoad.push({
        url: `/${cardBasePath}/${fileName}`,
        type: 'image',
        name: `card: ${cardId}`,
      });
    });

    // Load all assets with progress tracking
    const total = assetsToLoad.length;
    let loaded = 0;

    onProgress?.(loaded, total, 'Starting preload...');

    const loadPromises = assetsToLoad.map(async (asset) => {
      try {
        if (asset.type === 'image') {
          await this.preloadImage(asset.url);
        } else {
          await this.preloadAudio(asset.url);
        }

        this.loadedAssets.add(asset.url);
        loaded++;
        
        onProgress?.(loaded, total, `Loaded ${asset.name}`);
        
        console.log(`[ResourceLoader] Loaded ${asset.name} (${loaded}/${total})`);
      } catch (error) {
        console.warn(`[ResourceLoader] Failed to preload ${asset.name}:`, error);
        // Continue loading other assets even if one fails
        loaded++;
        onProgress?.(loaded, total, `Failed to load ${asset.name}`);
      }
    });

    await Promise.all(loadPromises);

    console.log(`[ResourceLoader] Preloading complete: ${this.loadedAssets.size}/${total} assets loaded`);
  }

  /**
   * Preload a single image
   */
  private preloadImage(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      
      img.src = url;
    });
  }

  /**
   * Preload a single audio file
   */
  private preloadAudio(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      
      audio.oncanplaythrough = () => resolve();
      audio.onerror = () => reject(new Error(`Failed to load audio: ${url}`));
      
      // Start loading
      audio.src = url;
      audio.load();
    });
  }

  /**
   * Check if an asset has been loaded
   */
  isAssetLoaded(url: string): boolean {
    return this.loadedAssets.has(url);
  }

  /**
   * Get loading statistics
   */
  getLoadingStats(): { loaded: number; urls: string[] } {
    return {
      loaded: this.loadedAssets.size,
      urls: Array.from(this.loadedAssets),
    };
  }

  /**
   * Clear loaded assets cache
   */
  clearCache(): void {
    this.loadedAssets.clear();
    console.log('[ResourceLoader] Cache cleared');
  }
}

// Export singleton instance
export const resourceLoader = new ResourceLoader();
