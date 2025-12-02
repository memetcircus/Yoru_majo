import { Howl, Howler } from 'howler';
import { ResourceManifest } from '../types/resources.types';

/**
 * Audio Service
 * 
 * Manages multi-channel audio playback using Howler.js
 * Implements 4 channels: BGM, Voice, SFX, Whispers
 * 
 * Requirements: 6.1
 */

interface AudioChannel {
  name: string;
  sounds: Map<string, Howl>;
  currentSound: Howl | null;
}

interface SfxInstance {
  sound: Howl;
  timestamp: number;
}

class AudioService {
  private initialized: boolean = false;

  // Audio channels
  private bgmChannel: AudioChannel = {
    name: 'bgm',
    sounds: new Map(),
    currentSound: null,
  };

  private voiceChannel: AudioChannel = {
    name: 'voice',
    sounds: new Map(),
    currentSound: null,
  };

  private sfxChannel: AudioChannel = {
    name: 'sfx',
    sounds: new Map(),
    currentSound: null,
  };

  private whisperChannel: AudioChannel = {
    name: 'whisper',
    sounds: new Map(),
    currentSound: null,
  };

  // State tracking
  private isDucking: boolean = false;
  private activeSfx: SfxInstance[] = [];
  private lastWhisperTime: number = 0;
  private whisperCooldownMs: number = 600;
  private maxConcurrentSfx: number = 4;

  // Volume settings
  private readonly bgmBaseVolume: number = 0.15; // Much lower - deep background ambience
  private readonly backgroundMusicVolume: number = 0.15; // Lower volume for ambient BG music
  private readonly voiceVolume: number = 0.5; // Reduced from 0.9 - balanced with BGM
  private readonly sfxVolume: number = 1.0; // Increased for mirror tap clarity
  private readonly whisperVolume: number = 0.5;
  private readonly duckingFactor: number = 0.4; // Even more ducking when voice plays

  // Background music state
  private backgroundMusicSound: Howl | null = null;
  private selectedBgmTrack: string | null = null; // Track selected for this session

  /**
   * Initialize the audio system
   * Sets up Howler global settings
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      // Configure Howler global settings
      Howler.autoUnlock = true;
      Howler.html5PoolSize = 10;
      Howler.volume(1.0);

      this.initialized = true;
      console.log('[AudioService] Initialized successfully');
    } catch (error) {
      console.error('[AudioService] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Load audio resources from manifest
   * Preloads critical audio files
   */
  async loadResources(manifest: ResourceManifest): Promise<void> {
    if (!this.initialized) {
      throw new Error('AudioService must be initialized before loading resources');
    }

    console.log('[AudioService] Resources loaded:', manifest.name);
  }

  /**
   * Check if audio system is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Get the full path for an audio resource
   */
  private getAudioPath(relativePath: string): string {
    // Ensure path starts with /assets/audio/
    if (relativePath.startsWith('/')) {
      return relativePath;
    }
    return `/assets/audio/${relativePath}`;
  }

  /**
   * Create or retrieve a Howl instance
   */
  private getOrCreateSound(
    channel: AudioChannel,
    path: string,
    options: {
      loop?: boolean;
      volume?: number;
      rate?: number;
      onend?: () => void;
    } = {}
  ): Howl {
    const fullPath = this.getAudioPath(path);
    
    // Check if sound already exists in channel
    if (channel.sounds.has(fullPath)) {
      const existingSound = channel.sounds.get(fullPath)!;
      // Update rate if specified
      if (options.rate !== undefined) {
        existingSound.rate(options.rate);
      }
      return existingSound;
    }

    // Create new Howl instance
    const sound = new Howl({
      src: [fullPath],
      format: ['mp3'], // All audio files are mp3
      loop: options.loop || false,
      volume: options.volume || 1.0,
      rate: options.rate || 1.0,
      onend: options.onend,
      html5: channel.name === 'bgm', // Use HTML5 Audio for BGM to save memory
    });

    channel.sounds.set(fullPath, sound);
    return sound;
  }

  /**
   * Clean up inactive sounds from a channel
   */
  private cleanupChannel(channel: AudioChannel): void {
    const toRemove: string[] = [];
    
    channel.sounds.forEach((sound, path) => {
      if (!sound.playing() && sound !== channel.currentSound) {
        sound.unload();
        toRemove.push(path);
      }
    });

    toRemove.forEach(path => channel.sounds.delete(path));
  }

  /**
   * Stop all audio playback
   */
  stopAll(): void {
    this.stopBgm();
    this.stopVoice();
    this.stopBackgroundMusic();
    Howler.stop();
  }

  /**
   * Mute/unmute all audio
   */
  setMuted(muted: boolean): void {
    Howler.mute(muted);
  }

  /**
   * Set global volume
   */
  setGlobalVolume(volume: number): void {
    Howler.volume(Math.max(0, Math.min(1, volume)));
  }

  // ============================================================================
  // BGM Playback (Requirements: 6.2)
  // ============================================================================

  /**
   * Select a random BGM track for this session
   * Should be called once at session start
   */
  selectSessionBgm(): string {
    const bgmTracks = [
      '/assets/audio/bg/bg_music_yorumajo_main_loop_01.mp3',
      '/assets/audio/bg/bg_music_yorumajo_main_loop_02.mp3',
      '/assets/audio/bg/bg_music_yorumajo_main_loop_03.mp3',
      '/assets/audio/bg/bg_music_yorumajo_main_loop_04.mp3',
      '/assets/audio/bg/bg_music_yorumajo_main_loop_05.mp3',
    ];

    const randomIndex = Math.floor(Math.random() * bgmTracks.length);
    const selectedTrack = bgmTracks[randomIndex]!; // Non-null assertion - array always has elements
    this.selectedBgmTrack = selectedTrack;
    
    console.log(`[AudioService] Selected BGM for session: ${selectedTrack}`);
    return selectedTrack;
  }

  /**
   * Get the currently selected BGM track for this session
   */
  getSelectedBgm(): string | null {
    return this.selectedBgmTrack;
  }

  /**
   * Play background music
   * @param trackId - Track identifier or path (optional - uses selected track if not provided)
   * @param loop - Whether to loop the track (default: true)
   */
  playBgm(trackId?: string, loop: boolean = true): void {
    if (!this.initialized) {
      console.warn('[AudioService] Cannot play BGM: not initialized');
      return;
    }

    try {
      // Use selected track if no trackId provided
      const track = trackId || this.selectedBgmTrack;
      
      if (!track) {
        console.warn('[AudioService] No BGM track selected or provided');
        return;
      }

      // Stop current BGM if playing
      if (this.bgmChannel.currentSound) {
        this.bgmChannel.currentSound.stop();
      }

      // Create and play new BGM with lower volume
      const sound = this.getOrCreateSound(this.bgmChannel, track, {
        loop,
        volume: this.isDucking ? this.bgmBaseVolume * this.duckingFactor : this.bgmBaseVolume,
      });

      sound.play();
      this.bgmChannel.currentSound = sound;

      console.log(`[AudioService] Playing BGM: ${track}, loop: ${loop}, volume: ${this.bgmBaseVolume}`);
    } catch (error) {
      console.error('[AudioService] Failed to play BGM:', error);
    }
  }

  /**
   * Stop background music
   */
  stopBgm(): void {
    if (this.bgmChannel.currentSound) {
      this.bgmChannel.currentSound.stop();
      this.bgmChannel.currentSound = null;
      console.log('[AudioService] BGM stopped');
    }
  }

  /**
   * Crossfade to a new BGM track
   * @param newTrackId - New track identifier or path
   * @param durationMs - Crossfade duration in milliseconds (default: 2000)
   */
  crossfadeBgm(newTrackId: string, durationMs: number = 2000): void {
    if (!this.initialized) {
      console.warn('[AudioService] Cannot crossfade BGM: not initialized');
      return;
    }

    try {
      const oldSound = this.bgmChannel.currentSound;
      const targetVolume = this.isDucking ? this.bgmBaseVolume * this.duckingFactor : this.bgmBaseVolume;

      // Create new sound at volume 0
      const newSound = this.getOrCreateSound(this.bgmChannel, newTrackId, {
        loop: true,
        volume: 0,
      });

      // Start playing new sound
      newSound.play();
      this.bgmChannel.currentSound = newSound;

      // Fade in new sound
      newSound.fade(0, targetVolume, durationMs);

      // Fade out old sound if it exists
      if (oldSound) {
        oldSound.fade(oldSound.volume(), 0, durationMs);
        
        // Stop and cleanup old sound after fade completes
        setTimeout(() => {
          oldSound.stop();
          oldSound.unload();
        }, durationMs + 100);
      }

      console.log(`[AudioService] Crossfading to BGM: ${newTrackId} over ${durationMs}ms`);
    } catch (error) {
      console.error('[AudioService] Failed to crossfade BGM:', error);
    }
  }

  /**
   * Get current BGM playing state
   */
  isBgmPlaying(): boolean {
    return this.bgmChannel.currentSound?.playing() || false;
  }

  /**
   * Set BGM volume
   */
  setBgmVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    if (this.bgmChannel.currentSound) {
      this.bgmChannel.currentSound.volume(clampedVolume);
    }
  }

  // ============================================================================
  // Background Music (Ambient Loop)
  // ============================================================================

  /**
   * Play background music (ambient loop for entire session)
   * @param trackPath - Path to background music file
   * @param volume - Volume level (default: 0.35)
   * @param fadeInDuration - Fade in duration in ms (default: 2000)
   */
  playBackgroundMusic(trackPath: string, volume: number = this.backgroundMusicVolume, fadeInDuration: number = 2000): void {
    if (!this.initialized) {
      console.warn('[AudioService] Cannot play background music: not initialized');
      return;
    }

    try {
      // Stop current background music if playing
      if (this.backgroundMusicSound) {
        this.stopBackgroundMusic(1000);
      }

      const fullPath = this.getAudioPath(trackPath);

      // Create new background music sound
      this.backgroundMusicSound = new Howl({
        src: [fullPath],
        loop: true,
        volume: 0, // Start at 0 for fade-in
        html5: true, // Use HTML5 Audio for long loops
      });

      // Play and fade in
      this.backgroundMusicSound.play();
      this.backgroundMusicSound.fade(0, volume, fadeInDuration);

      console.log(`[AudioService] Playing background music: ${trackPath} (fade-in: ${fadeInDuration}ms)`);
    } catch (error) {
      console.error('[AudioService] Failed to play background music:', error);
    }
  }

  /**
   * Stop background music
   * @param fadeOutDuration - Fade out duration in ms (default: 1000)
   */
  stopBackgroundMusic(fadeOutDuration: number = 1000): void {
    if (this.backgroundMusicSound) {
      const sound = this.backgroundMusicSound;
      const currentVolume = sound.volume();

      // Fade out
      sound.fade(currentVolume, 0, fadeOutDuration);

      // Stop and unload after fade completes
      setTimeout(() => {
        sound.stop();
        sound.unload();
      }, fadeOutDuration + 100);

      this.backgroundMusicSound = null;
      console.log(`[AudioService] Background music stopped (fade-out: ${fadeOutDuration}ms)`);
    }
  }

  /**
   * Pause background music
   */
  pauseBackgroundMusic(): void {
    if (this.backgroundMusicSound && this.backgroundMusicSound.playing()) {
      this.backgroundMusicSound.pause();
      console.log('[AudioService] Background music paused');
    }
  }

  /**
   * Resume background music
   */
  resumeBackgroundMusic(): void {
    if (this.backgroundMusicSound && !this.backgroundMusicSound.playing()) {
      this.backgroundMusicSound.play();
      console.log('[AudioService] Background music resumed');
    }
  }

  /**
   * Check if background music is playing
   */
  isBackgroundMusicPlaying(): boolean {
    return this.backgroundMusicSound?.playing() || false;
  }

  /**
   * Set background music volume
   */
  setBackgroundMusicVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    if (this.backgroundMusicSound) {
      this.backgroundMusicSound.volume(clampedVolume);
    }
  }

  // ============================================================================
  // Voice Playback with Ducking (Requirements: 6.3)
  // ============================================================================

  /**
   * Play voice clip with BGM ducking
   * @param clipPath - Path to voice clip
   * @param onComplete - Callback when voice finishes playing
   * @param playbackRate - Playback speed (1.0 = normal, 1.2 = 20% faster, etc.)
   */
  playVoice(clipPath: string, onComplete?: () => void, playbackRate: number = 1.0): void {
    if (!this.initialized) {
      console.warn('[AudioService] Cannot play voice: not initialized');
      return;
    }

    try {
      // Stop current voice if playing
      if (this.voiceChannel.currentSound) {
        this.voiceChannel.currentSound.stop();
      }

      // Enable ducking before playing voice
      this.setVoiceDucking(true);

      // Create and play voice
      const sound = this.getOrCreateSound(this.voiceChannel, clipPath, {
        loop: false,
        volume: this.voiceVolume,
        rate: playbackRate,
        onend: () => {
          // Disable ducking when voice ends
          this.setVoiceDucking(false);
          this.voiceChannel.currentSound = null;
          
          // Call user callback
          if (onComplete) {
            onComplete();
          }
        },
      });

      sound.play();
      this.voiceChannel.currentSound = sound;

      console.log(`[AudioService] Playing voice: ${clipPath} at ${playbackRate}× speed`);
    } catch (error) {
      console.error('[AudioService] Failed to play voice:', error);
      // Ensure ducking is disabled on error
      this.setVoiceDucking(false);
    }
  }

  /**
   * Stop voice playback
   */
  stopVoice(): void {
    if (this.voiceChannel.currentSound) {
      this.voiceChannel.currentSound.stop();
      this.voiceChannel.currentSound = null;
      this.setVoiceDucking(false);
      console.log('[AudioService] Voice stopped');
    }
  }

  /**
   * Enable or disable BGM ducking
   * Reduces BGM volume by 6dB when voice is playing
   * @param enabled - Whether ducking should be enabled
   */
  setVoiceDucking(enabled: boolean): void {
    if (this.isDucking === enabled) {
      return; // Already in desired state
    }

    this.isDucking = enabled;

    if (this.bgmChannel.currentSound) {
      const currentVolume = this.bgmChannel.currentSound.volume();
      const targetVolume = enabled 
        ? this.bgmBaseVolume * this.duckingFactor 
        : this.bgmBaseVolume;

      // Smooth fade to target volume
      this.bgmChannel.currentSound.fade(currentVolume, targetVolume, 300);

      console.log(`[AudioService] BGM ducking ${enabled ? 'enabled' : 'disabled'}: ${currentVolume.toFixed(2)} → ${targetVolume.toFixed(2)}`);
    }
  }

  /**
   * Check if voice is currently playing
   */
  isVoicePlaying(): boolean {
    return this.voiceChannel.currentSound?.playing() || false;
  }

  // ============================================================================
  // SFX Playback with Concurrency Limiting (Requirements: 6.4)
  // ============================================================================

  /**
   * Play sound effect with concurrency limiting
   * Limits to 4 concurrent SFX sounds
   * @param sfxId - Sound effect identifier or path
   */
  playSfx(sfxId: string): void {
    if (!this.initialized) {
      console.warn('[AudioService] Cannot play SFX: not initialized');
      return;
    }

    try {
      // Clean up finished SFX instances
      this.cleanupActiveSfx();

      // Check if we've reached the concurrent limit
      if (this.activeSfx.length >= this.maxConcurrentSfx) {
        // Stop the oldest SFX to make room
        const oldest = this.activeSfx.shift();
        if (oldest) {
          oldest.sound.stop();
          console.log('[AudioService] Stopped oldest SFX to make room');
        }
      }

      // Create and play SFX
      const sound = this.getOrCreateSound(this.sfxChannel, sfxId, {
        loop: false,
        volume: this.sfxVolume,
        onend: () => {
          // Remove from active list when finished
          this.activeSfx = this.activeSfx.filter(sfx => sfx.sound !== sound);
        },
      });

      sound.play();

      // Track this SFX instance
      this.activeSfx.push({
        sound,
        timestamp: Date.now(),
      });

      console.log(`[AudioService] Playing SFX: ${sfxId} (${this.activeSfx.length}/${this.maxConcurrentSfx} active)`);
    } catch (error) {
      console.error('[AudioService] Failed to play SFX:', error);
    }
  }

  /**
   * Clean up finished SFX instances from the active list
   */
  private cleanupActiveSfx(): void {
    this.activeSfx = this.activeSfx.filter(sfx => sfx.sound.playing());
  }

  /**
   * Get count of currently playing SFX
   */
  getActiveSfxCount(): number {
    this.cleanupActiveSfx();
    return this.activeSfx.length;
  }

  /**
   * Stop all SFX
   */
  stopAllSfx(): void {
    this.activeSfx.forEach(sfx => sfx.sound.stop());
    this.activeSfx = [];
    console.log('[AudioService] All SFX stopped');
  }

  // ============================================================================
  // Whisper Playback with Cooldown (Requirements: 6.5)
  // ============================================================================

  /**
   * Play whisper sound with cooldown
   * Applies 600ms cooldown between whispers
   * @param whisperId - Whisper sound identifier or path
   * @returns true if whisper was played, false if on cooldown
   */
  playWhisper(whisperId: string): boolean {
    if (!this.initialized) {
      console.warn('[AudioService] Cannot play whisper: not initialized');
      return false;
    }

    const now = Date.now();
    const timeSinceLastWhisper = now - this.lastWhisperTime;

    // Check cooldown
    if (timeSinceLastWhisper < this.whisperCooldownMs) {
      const remainingCooldown = this.whisperCooldownMs - timeSinceLastWhisper;
      console.log(`[AudioService] Whisper on cooldown: ${remainingCooldown}ms remaining`);
      return false;
    }

    try {
      // Stop current whisper if playing
      if (this.whisperChannel.currentSound) {
        this.whisperChannel.currentSound.stop();
      }

      // Create and play whisper
      const sound = this.getOrCreateSound(this.whisperChannel, whisperId, {
        loop: false,
        volume: this.whisperVolume,
        onend: () => {
          this.whisperChannel.currentSound = null;
        },
      });

      sound.play();
      this.whisperChannel.currentSound = sound;
      this.lastWhisperTime = now;

      console.log(`[AudioService] Playing whisper: ${whisperId}`);
      return true;
    } catch (error) {
      console.error('[AudioService] Failed to play whisper:', error);
      return false;
    }
  }

  /**
   * Play a random whisper from a set
   * @param whisperIds - Array of whisper identifiers
   * @returns true if whisper was played, false if on cooldown
   */
  playRandomWhisper(whisperIds: string[]): boolean {
    if (whisperIds.length === 0) {
      console.warn('[AudioService] No whisper IDs provided');
      return false;
    }

    const randomIndex = Math.floor(Math.random() * whisperIds.length);
    const whisperId = whisperIds[randomIndex];
    if (!whisperId) {
      console.warn('[AudioService] Invalid whisper ID at index', randomIndex);
      return false;
    }
    return this.playWhisper(whisperId);
  }

  /**
   * Check if whisper is on cooldown
   */
  isWhisperOnCooldown(): boolean {
    const timeSinceLastWhisper = Date.now() - this.lastWhisperTime;
    return timeSinceLastWhisper < this.whisperCooldownMs;
  }

  /**
   * Get remaining cooldown time in milliseconds
   */
  getWhisperCooldownRemaining(): number {
    const timeSinceLastWhisper = Date.now() - this.lastWhisperTime;
    const remaining = this.whisperCooldownMs - timeSinceLastWhisper;
    return Math.max(0, remaining);
  }

  /**
   * Set whisper cooldown duration
   */
  setWhisperCooldown(cooldownMs: number): void {
    this.whisperCooldownMs = Math.max(0, cooldownMs);
  }

  // ============================================================================
  // Resource Loading (Requirements: 6.6, 11.3)
  // ============================================================================

  /**
   * Preload critical audio files
   * @param paths - Array of audio file paths to preload
   * @param onProgress - Progress callback (loaded, total)
   * @returns Promise that resolves when all files are loaded
   */
  async preloadAudio(
    paths: string[],
    onProgress?: (loaded: number, total: number) => void
  ): Promise<void> {
    if (!this.initialized) {
      throw new Error('AudioService must be initialized before preloading');
    }

    const total = paths.length;
    let loaded = 0;

    console.log(`[AudioService] Preloading ${total} audio files...`);

    const loadPromises = paths.map(path => {
      return new Promise<void>((resolve) => {
        const fullPath = this.getAudioPath(path);
        
        const sound = new Howl({
          src: [fullPath],
          preload: true,
          onload: () => {
            loaded++;
            if (onProgress) {
              onProgress(loaded, total);
            }
            console.log(`[AudioService] Loaded: ${path} (${loaded}/${total})`);
            resolve();
          },
          onloaderror: (_id, error) => {
            console.error(`[AudioService] Failed to load: ${path}`, error);
            loaded++;
            if (onProgress) {
              onProgress(loaded, total);
            }
            // Don't reject - continue loading other files
            resolve();
          },
        });

        // Store in appropriate channel based on path
        if (path.includes('/bg/')) {
          this.bgmChannel.sounds.set(fullPath, sound);
        } else if (path.includes('/voice/')) {
          this.voiceChannel.sounds.set(fullPath, sound);
        } else if (path.includes('/sfx/')) {
          this.sfxChannel.sounds.set(fullPath, sound);
        }
      });
    });

    await Promise.all(loadPromises);
    console.log(`[AudioService] Preloading complete: ${loaded}/${total} files loaded`);
  }

  /**
   * Preload critical audio based on manifest
   * Loads entrance voice clips, first round BGM, and essential SFX
   */
  async preloadCriticalAudio(
    manifest: ResourceManifest,
    onProgress?: (loaded: number, total: number) => void
  ): Promise<void> {
    const criticalPaths: string[] = [];

    // Add entrance voice clips (first 2 from normal mode)
    if (manifest.resources?.audio?.witchVoice?.normal?.categories?.entrance) {
      const entranceClips = manifest.resources.audio.witchVoice.normal.categories.entrance.slice(0, 2);
      criticalPaths.push(...entranceClips);
    }

    // Add first BGM track
    if (manifest.resources?.audio?.bgMusic) {
      const bgmTracks = Object.values(manifest.resources.audio.bgMusic);
      if (bgmTracks.length > 0) {
        const firstTrack = bgmTracks[0];
        if (firstTrack && typeof firstTrack === 'object' && 'file' in firstTrack) {
          criticalPaths.push(firstTrack.file);
        }
      }
    }

    // Add essential SFX
    const essentialSfx = [
      'sfx/sfx_card_flash.mp3',
      'sfx/sfx_ritual_whisper_hit1.mp3',
      'sfx/sfx_transition_rain_swipe.mp3',
    ];
    criticalPaths.push(...essentialSfx);

    await this.preloadAudio(criticalPaths, onProgress);
  }

  /**
   * Get loading progress for a specific audio file
   * @param path - Audio file path
   * @returns Loading progress (0-1) or null if not found
   */
  getLoadProgress(path: string): number | null {
    const fullPath = this.getAudioPath(path);
    
    // Check all channels for the sound
    const channels = [
      this.bgmChannel,
      this.voiceChannel,
      this.sfxChannel,
      this.whisperChannel,
    ];

    for (const channel of channels) {
      const sound = channel.sounds.get(fullPath);
      if (sound) {
        return sound.state() === 'loaded' ? 1 : 0;
      }
    }

    return null;
  }

  /**
   * Unload unused audio resources to free memory
   */
  unloadUnusedAudio(): void {
    this.cleanupChannel(this.bgmChannel);
    this.cleanupChannel(this.voiceChannel);
    this.cleanupChannel(this.sfxChannel);
    this.cleanupChannel(this.whisperChannel);
    console.log('[AudioService] Unused audio resources unloaded');
  }
}

// Export singleton instance
export const audioService = new AudioService();
export default audioService;
