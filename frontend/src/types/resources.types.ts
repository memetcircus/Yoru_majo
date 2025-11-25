/**
 * Resource manifest type definitions for Yoru Majo frontend.
 * Defines the structure of the resources.json manifest file.
 */

import type { AudioResource, VoiceSet, BgmTrackId, SfxId } from "./audio.types";

/**
 * Card resource configuration
 */
export interface CardResources {
  basePath: string;
  ids: string[]; // All 48 card IDs (A1-F8)
  filePattern: string; // e.g., "{id}.png"
  size: {
    width: number;
    height: number;
  };
}

/**
 * Visual resource paths
 */
export interface VisualResources {
  backgrounds: {
    bathroom: string;
    mirror_closeup: string;
  };
  effects: {
    flash: string;
    flash_center: string;
    flash_blast: string;
    flash_expand: string;
    flash_ring: string;
    flash_ring_reverse: string;
    focus_glow: string;
    spark_trail: string;
    spark_trail_reverse: string;
    burst: string;
    witch_silhouette: string;
  };
}

/**
 * Audio resource configuration
 */
export interface AudioResources {
  bgMusic: Record<BgmTrackId, AudioResource>;
  sfx: Record<SfxId, string>;
  witchVoice: {
    normal: VoiceSet;
    deep: VoiceSet;
  };
}

/**
 * Complete resource manifest structure
 */
export interface ResourceManifest {
  name: string;
  description: string;
  version: string;
  resources: {
    cards: CardResources;
    visuals: VisualResources;
    audio: AudioResources;
  };
}

/**
 * Resource loading state
 */
export interface ResourceLoadState {
  manifest?: ResourceManifest;
  loaded: boolean;
  loading: boolean;
  error?: string;
  progress: {
    total: number;
    loaded: number;
    percentage: number;
  };
}

/**
 * Asset type for preloading
 */
export type AssetType = "image" | "audio" | "manifest";

/**
 * Asset load result
 */
export interface AssetLoadResult {
  path: string;
  type: AssetType;
  success: boolean;
  error?: string;
}
