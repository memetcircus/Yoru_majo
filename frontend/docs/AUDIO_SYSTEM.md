# Audio System Documentation

This document describes the Yoru Majo audio system architecture, including channel configuration, resource loading, TTS integration, and audio playback management.

## Overview

The audio system provides an immersive horror atmosphere through a 4-channel architecture that manages background music, witch voice, sound effects, and whispers. The system is built on Howler.js and integrates with ElevenLabs for dynamic text-to-speech synthesis.

**Audio Service**: `src/services/audio.service.ts`

**TTS Service**: `src/services/tts.service.ts`

**Audio Store**: `src/stores/audioStore.ts`

## Architecture

### 4-Channel Audio System

```
┌─────────────────────────────────────────────────────────┐
│                   Audio Engine (Howler.js)              │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │ BGM Channel  │  │Voice Channel │  │ SFX Channel  │ │
│  │              │  │              │  │              │ │
│  │ - Looping    │  │ - Ducking    │  │ - Max 4      │ │
│  │ - Crossfade  │  │ - Priority   │  │ - Concurrent │ │
│  │ - Volume: 1.0│  │ - Volume: 1.0│  │ - Volume: 0.8│ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                         │
│  ┌──────────────┐                                      │
│  │Whisper Chan. │                                      │
│  │              │                                      │
│  │ - Cooldown   │                                      │
│  │ - 600ms      │                                      │
│  │ - Volume: 0.6│                                      │
│  └──────────────┘                                      │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              ElevenLabs TTS Service                     │
│  - Dynamic witch voice synthesis                        │
│  - Speed adjustment (1.3-1.4× for persona snapshot)    │
│  - Streaming audio playback                             │
└─────────────────────────────────────────────────────────┘
```

### Channel Specifications

| Channel | Purpose | Max Concurrent | Volume | Special Features |
|---------|---------|----------------|--------|------------------|
| BGM | Background music | 1 | 1.0 (0.5 when ducked) | Looping, crossfading |
| Voice | Witch voice (static + TTS) | 1 | 1.0 | BGM ducking, priority |
| SFX | Sound effects | 4 | 0.8 | Concurrency limiting |
| Whisper | Card hover whispers | 1 | 0.6 | 600ms cooldown |

## Audio Service API

### Initialization

```typescript
class AudioService {
  private bgmChannel: Howl | null = null;
  private voiceChannel: Howl | null = null;
  private sfxChannels: Howl[] = [];
  private whisperChannel: Howl | null = null;
  private lastWhisperTime: number = 0;
  
  async initialize(): Promise<void> {
    // Initialize Howler.js
    // Set up audio context
    // Load resource manifest
  }
}
```

**Usage**:
```typescript
// In App.tsx on mount
useEffect(() => {
  const initAudio = async () => {
    try {
      await audioService.initialize();
      audioStore.setAudioInitialized(true);
    } catch (error) {
      console.error("Audio initialization failed:", error);
    }
  };
  
  initAudio();
}, []);
```

**Browser Autoplay Policy**:
- Audio initialization requires user interaction
- First audio playback happens after mode selection (user click)
- Subsequent audio plays automatically

---

### BGM Channel

#### Play BGM

```typescript
playBgm(trackId: string, loop: boolean = true): void
```

**Parameters**:
- `trackId`: Resource ID from manifest (e.g., "bg_music_yoromajo_main_loop")
- `loop`: Whether to loop the track (default: true)

**Usage**:
```typescript
// In SplashScreen
useEffect(() => {
  audioService.playBgm("bg_music_yoromajo_main_loop");
  
  return () => {
    audioService.stopBgm();
  };
}, []);
```

**Features**:
- Automatic looping
- Seamless loop points
- Volume control
- Fade in/out

---

#### Stop BGM

```typescript
stopBgm(fadeOutMs: number = 1000): void
```

**Parameters**:
- `fadeOutMs`: Fade out duration in milliseconds (default: 1000ms)

**Usage**:
```typescript
// When transitioning to silence
audioService.stopBgm(2000); // 2 second fade out
```

---

#### Crossfade BGM

```typescript
crossfadeBgm(newTrackId: string, durationMs: number = 2000): void
```

**Parameters**:
- `newTrackId`: New track resource ID
- `durationMs`: Crossfade duration (default: 2000ms)

**Usage**:
```typescript
// When transitioning between ritual phases
audioService.crossfadeBgm("bg_music_yoromajo_ritual_loop", 3000);
```

**Implementation**:
```typescript
crossfadeBgm(newTrackId: string, durationMs: number = 2000): void {
  const oldBgm = this.bgmChannel;
  
  // Fade out old track
  if (oldBgm) {
    oldBgm.fade(oldBgm.volume(), 0, durationMs);
    setTimeout(() => oldBgm.stop(), durationMs);
  }
  
  // Load and fade in new track
  const newBgm = new Howl({
    src: [this.getResourcePath(newTrackId)],
    loop: true,
    volume: 0,
  });
  
  newBgm.play();
  newBgm.fade(0, 1.0, durationMs);
  
  this.bgmChannel = newBgm;
  audioStore.setCurrentBgmTrack(newTrackId);
}
```

---

### Voice Channel

#### Play Voice (Static Clips)

```typescript
playVoice(clipPath: string, onComplete?: () => void): void
```

**Parameters**:
- `clipPath`: Path to voice clip (e.g., "voice/normal/ym_entrance_01.mp3")
- `onComplete`: Callback when voice finishes

**Usage**:
```typescript
// In SplashScreen
const playEntranceVoice = () => {
  const entranceClips = [
    "voice/normal/ym_entrance_01.mp3",
    "voice/normal/ym_entrance_02.mp3",
    // ... more clips
  ];
  
  const randomClip = entranceClips[Math.floor(Math.random() * entranceClips.length)];
  
  audioService.playVoice(randomClip, () => {
    console.log("Entrance voice complete");
  });
};
```

**Features**:
- Automatic BGM ducking (-6dB)
- Priority over other audio
- Completion callback
- Visual indicator during playback

---

#### Play Voice (TTS)

```typescript
async synthesizeAndPlay(
  text: string,
  speedMultiplier: number = 1.0,
  onComplete?: () => void
): Promise<void>
```

**Parameters**:
- `text`: Text to synthesize
- `speedMultiplier`: Playback speed (1.0 = normal, 1.35 = faster)
- `onComplete`: Callback when voice finishes

**Usage**:
```typescript
// In InterpretationScreen for persona snapshot
const playPersonaSnapshot = async () => {
  const snapshotText = sessionStore.analysis?.persona_snapshot_text;
  if (!snapshotText) return;
  
  try {
    await audioService.synthesizeAndPlay(
      snapshotText,
      1.35, // Faster playback for snapshot
      () => {
        // Unlock "Ask the mirror" button
        uiStore.setFreeChatUnlocked(true);
      }
    );
  } catch (error) {
    console.error("TTS failed:", error);
    // Fallback: show text only
    uiStore.setFreeChatUnlocked(true);
  }
};
```

**Implementation**:
```typescript
async synthesizeAndPlay(
  text: string,
  speedMultiplier: number = 1.0,
  onComplete?: () => void
): Promise<void> {
  // Synthesize with ElevenLabs
  const audioBuffer = await ttsService.synthesize(text);
  
  // Create Howl from buffer
  const voice = new Howl({
    src: [audioBuffer],
    rate: speedMultiplier,
    onend: () => {
      this.restoreBgmVolume();
      audioStore.setVoicePlaying(false);
      onComplete?.();
    },
  });
  
  // Duck BGM and play
  this.duckBgm();
  audioStore.setVoicePlaying(true);
  voice.play();
  
  this.voiceChannel = voice;
}
```

---

#### BGM Ducking

```typescript
private duckBgm(): void {
  if (this.bgmChannel) {
    this.bgmChannel.fade(1.0, 0.5, 500); // -6dB in 500ms
  }
}

private restoreBgmVolume(): void {
  if (this.bgmChannel) {
    this.bgmChannel.fade(0.5, 1.0, 500); // Restore in 500ms
  }
}
```

**Ducking Behavior**:
- BGM volume: 1.0 → 0.5 (-6dB) when voice starts
- BGM volume: 0.5 → 1.0 when voice ends
- Smooth 500ms fade transitions
- Automatic restoration on voice completion

---

### SFX Channel

#### Play SFX

```typescript
playSfx(sfxId: string): void
```

**Parameters**:
- `sfxId`: Resource ID from manifest (e.g., "sfx_card_flash")

**Usage**:
```typescript
// In Card component on selection
const handleCardClick = () => {
  if (phase === "fear") {
    audioService.playSfx("sfx_card_flash_center");
  } else {
    audioService.playSfx("sfx_card_flash_ring");
  }
  
  onCardSelect(cardId);
};
```

**Concurrency Limiting**:
```typescript
playSfx(sfxId: string): void {
  // Limit to 4 concurrent SFX
  if (this.sfxChannels.length >= 4) {
    // Stop oldest SFX
    const oldest = this.sfxChannels.shift();
    oldest?.stop();
  }
  
  const sfx = new Howl({
    src: [this.getResourcePath(sfxId)],
    volume: 0.8,
    onend: () => {
      // Remove from active channels
      const index = this.sfxChannels.indexOf(sfx);
      if (index > -1) {
        this.sfxChannels.splice(index, 1);
      }
    },
  });
  
  sfx.play();
  this.sfxChannels.push(sfx);
}
```

**Available SFX**:
- `sfx_card_flash` - Card selection flash
- `sfx_card_flash_center` - Fear selection flash
- `sfx_card_flash_ring` - Closer selection flash
- `sfx_card_flash_blast` - Round completion flash
- `sfx_card_spark_trail` - Fear selection spark
- `sfx_card_spark_trail_reverse` - Closer selection spark
- `sfx_transition_rain_swipe` - Transition effect
- `sfx_ui_mirror_tap` - UI interaction
- `omen_screen_whisper_01` through `omen_screen_whisper_08` - Final omen screen ambient whispers (8 variants)

---

### Whisper Channel

#### Play Whisper

```typescript
playWhisper(whisperId: string): void
```

**Parameters**:
- `whisperId`: Resource ID from manifest (e.g., "sfx_ritual_whisper_hit1")

**Usage**:
```typescript
// In Card component on hover
const handleCardHover = () => {
  audioService.playWhisper("sfx_ritual_whisper_hit1");
  onCardHover(cardId);
};
```

**Cooldown Implementation**:
```typescript
playWhisper(whisperId: string): void {
  const now = Date.now();
  const timeSinceLastWhisper = now - this.lastWhisperTime;
  
  // Enforce 600ms cooldown
  if (timeSinceLastWhisper < 600) {
    return; // Ignore whisper request
  }
  
  const whisper = new Howl({
    src: [this.getResourcePath(whisperId)],
    volume: 0.6,
  });
  
  whisper.play();
  this.whisperChannel = whisper;
  this.lastWhisperTime = now;
}
```

**Available Whispers**:
- `sfx_ritual_whisper_hit1`
- `sfx_ritual_whisper_hit2`
- `sfx_ritual_whisper_hit3`

**Random Selection**:
```typescript
const playRandomWhisper = () => {
  const whispers = [
    "sfx_ritual_whisper_hit1",
    "sfx_ritual_whisper_hit2",
    "sfx_ritual_whisper_hit3",
  ];
  
  const randomWhisper = whispers[Math.floor(Math.random() * whispers.length)];
  audioService.playWhisper(randomWhisper);
};
```

---

### Final Omen Screen Ambient Whispers

**Special Implementation**: The Final Omen Screen plays a random ambient whisper when the witch appears.

**Files**: 8 variants (`omen_screen_whisper_01.mp3` through `omen_screen_whisper_08.mp3`)

**Implementation**:
```typescript
// In FinalOmenScreen.tsx
React.useEffect(() => {
  const playAmbientWhisper = async () => {
    try {
      // Random whisper (01-08)
      const whisperIndex = Math.floor(Math.random() * 8) + 1;
      const whisperPath = `/assets/audio/sfx/omen_screen_whisper_${whisperIndex.toString().padStart(2, '0')}.mp3`;
      
      const whisperAudio = new Audio(whisperPath);
      whisperAudio.volume = 0.4; // Low volume, ambient
      await whisperAudio.play();
      
      console.log(`[FinalOmenScreen] Playing ambient whisper: ${whisperPath}`);
    } catch (error) {
      console.error('[FinalOmenScreen] Failed to play ambient whisper:', error);
    }
  };

  playAmbientWhisper();
}, []); // Run once on mount
```

**Characteristics**:
- **Volume**: 0.4 (low, ambient)
- **Tone**: Deep, unsettling, from-the-depths feeling
- **Trigger**: Screen mount (witch appears)
- **Frequency**: Once per screen load
- **Purpose**: Atmospheric enhancement for final ritual phase

---

## TTS Service

### ElevenLabs Integration

```typescript
class TtsService {
  private apiKey: string;
  private voiceId: string = "default_witch_voice";
  
  async synthesize(text: string, options?: TtsOptions): Promise<string> {
    // Call ElevenLabs API
    // Return audio URL or base64
  }
}
```

### Synthesize Text

```typescript
async synthesize(
  text: string,
  options?: TtsOptions
): Promise<string>
```

**Parameters**:
- `text`: Text to synthesize
- `options`: Optional TTS configuration

**Options**:
```typescript
interface TtsOptions {
  voiceId?: string;           // ElevenLabs voice ID
  model?: string;             // TTS model (default: "eleven_monolingual_v1")
  speedMultiplier?: number;   // Playback speed (applied after synthesis)
  stability?: number;         // Voice stability (0-1, default: 0.5)
  similarityBoost?: number;   // Voice similarity (0-1, default: 0.75)
}
```

**Usage**:
```typescript
// Synthesize persona snapshot
const audioUrl = await ttsService.synthesize(
  "You flinch at rigid faces yet carry a small judge inside your own chest.",
  {
    voiceId: "witch_voice_id",
    stability: 0.6,
    similarityBoost: 0.8,
  }
);
```

**Implementation**:
```typescript
async synthesize(text: string, options?: TtsOptions): Promise<string> {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${options?.voiceId || this.voiceId}`,
    {
      method: "POST",
      headers: {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": this.apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: options?.model || "eleven_monolingual_v1",
        voice_settings: {
          stability: options?.stability || 0.5,
          similarity_boost: options?.similarityBoost || 0.75,
        },
      }),
    }
  );
  
  if (!response.ok) {
    throw new Error(`TTS synthesis failed: ${response.statusText}`);
  }
  
  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}
```

---

### Speed Adjustment

Speed adjustment is applied during playback, not synthesis:

```typescript
// Synthesize at normal speed
const audioUrl = await ttsService.synthesize(text);

// Play at 1.35× speed
const voice = new Howl({
  src: [audioUrl],
  rate: 1.35, // Speed multiplier
});

voice.play();
```

**Speed Guidelines**:
- **Normal voice**: 1.0× (default)
- **Persona snapshot**: 1.3-1.4× (faster for readability)
- **Omen**: 1.0× (slow and dramatic)
- **Rejection**: 1.0-1.1× (cold and measured)

---

### Error Handling

```typescript
async synthesizeAndPlay(text: string): Promise<void> {
  try {
    const audioUrl = await ttsService.synthesize(text);
    await audioService.playVoiceFromUrl(audioUrl);
  } catch (error) {
    console.error("TTS synthesis failed:", error);
    
    // Fallback: display text only
    uiStore.setError("Voice synthesis unavailable. Displaying text.");
    showTextOverlay(text);
  }
}
```

**Fallback Strategy**:
1. Attempt TTS synthesis
2. On failure, display text in UI
3. Log error for debugging
4. Continue ritual flow

---

## Resource Loading

### Resource Manifest

Audio resources are defined in `public/assets/yorumajo_resources.json`:

```json
{
  "audio": {
    "bgMusic": {
      "bg_music_yoromajo_main_loop": {
        "file": "assets/audio/bg/bg_music_yoromajo_main_loop.mp3",
        "weight": 1.0,
        "durationHintSec": 120
      },
      "bg_music_yoromajo_ritual_loop": {
        "file": "assets/audio/bg/bg_music_yoromajo_ritual_loop.mp3",
        "weight": 1.0,
        "durationHintSec": 180
      }
    },
    "sfx": {
      "sfx_card_flash": "assets/audio/sfx/sfx_card_flash.mp3",
      "sfx_card_flash_center": "assets/audio/sfx/ sfx_card_flash_center.mp3",
      "sfx_card_flash_ring": "assets/audio/sfx/sfx_card_flash_ring.mp3",
      "sfx_ritual_whisper_hit1": "assets/audio/sfx/sfx_ritual_whisper_hit1.mp3"
    },
    "witchVoice": {
      "normal": {
        "basePath": "assets/audio/voice/normal",
        "categories": {
          "entrance": [
            "ym_entrance_01.mp3",
            "ym_entrance_02.mp3",
            "ym_entrance_03.mp3"
          ],
          "round": [
            "ym_round_normal_01.mp3",
            "ym_round_normal_02.mp3"
          ],
          "interpret_intro": [
            "ym_interpret_intro_01.mp3",
            "ym_interpret_intro_02.mp3"
          ]
        }
      },
      "deep": {
        "basePath": "assets/audio/voice/deep",
        "categories": {
          "intro": [
            " ym_deep_intro_01.mp3",
            " ym_deep_intro_02.mp3"
          ],
          "round": [
            "ym_deep_round_01.mp3"
          ]
        }
      }
    }
  }
}
```

---

### Load Resources

```typescript
async loadResources(manifest: ResourceManifest): Promise<void> {
  const criticalResources = [
    // BGM
    manifest.audio.bgMusic.bg_music_yoromajo_main_loop.file,
    
    // Entrance voices
    ...manifest.audio.witchVoice.normal.categories.entrance.map(
      file => `${manifest.audio.witchVoice.normal.basePath}/${file}`
    ),
    
    // Critical SFX
    manifest.audio.sfx.sfx_card_flash,
    manifest.audio.sfx.sfx_transition_rain_swipe,
  ];
  
  // Preload critical resources
  await Promise.all(
    criticalResources.map(path => this.preloadAudio(path))
  );
}

private async preloadAudio(path: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const howl = new Howl({
      src: [path],
      preload: true,
      onload: () => resolve(),
      onloaderror: (id, error) => reject(error),
    });
  });
}
```

---

### Loading Progress

```typescript
async loadResourcesWithProgress(
  manifest: ResourceManifest,
  onProgress: (loaded: number, total: number) => void
): Promise<void> {
  const resources = this.getCriticalResources(manifest);
  let loaded = 0;
  
  for (const resource of resources) {
    await this.preloadAudio(resource);
    loaded++;
    onProgress(loaded, resources.length);
  }
}
```

**Usage**:
```typescript
// In App.tsx
const [loadingProgress, setLoadingProgress] = useState(0);

useEffect(() => {
  const loadAudio = async () => {
    await audioService.loadResourcesWithProgress(
      manifest,
      (loaded, total) => {
        setLoadingProgress((loaded / total) * 100);
      }
    );
  };
  
  loadAudio();
}, []);
```

---

## Audio Store

### State Management

```typescript
interface AudioStore {
  isBgmPlaying: boolean;
  isVoicePlaying: boolean;
  currentBgmTrack: string | null;
  audioInitialized: boolean;
  
  setBgmPlaying: (playing: boolean) => void;
  setVoicePlaying: (playing: boolean) => void;
  setCurrentBgmTrack: (trackId: string | null) => void;
  setAudioInitialized: (initialized: boolean) => void;
}
```

**Usage**:
```typescript
// In VoiceIndicator component
const VoiceIndicator = () => {
  const isVoicePlaying = useAudioStore(state => state.isVoicePlaying);
  
  if (!isVoicePlaying) return null;
  
  return (
    <div className="voice-indicator">
      <span className="pulse">🎙️</span>
      <span>The witch speaks...</span>
    </div>
  );
};
```

---

## Testing

### Unit Tests

Test audio service methods:

```typescript
// src/services/audio.service.test.ts
describe("AudioService", () => {
  it("should duck BGM when voice plays", () => {
    audioService.playBgm("bg_music_yoromajo_main_loop");
    const initialVolume = audioService.bgmChannel?.volume();
    
    audioService.playVoice("voice/normal/ym_entrance_01.mp3");
    
    const duckedVolume = audioService.bgmChannel?.volume();
    expect(duckedVolume).toBe(initialVolume * 0.5);
  });
  
  it("should limit SFX to 4 concurrent", () => {
    for (let i = 0; i < 6; i++) {
      audioService.playSfx("sfx_card_flash");
    }
    
    expect(audioService.sfxChannels.length).toBeLessThanOrEqual(4);
  });
  
  it("should enforce whisper cooldown", () => {
    audioService.playWhisper("sfx_ritual_whisper_hit1");
    audioService.playWhisper("sfx_ritual_whisper_hit2"); // Should be ignored
    
    // Wait 600ms
    await sleep(600);
    
    audioService.playWhisper("sfx_ritual_whisper_hit3"); // Should play
  });
});
```

---

### Property-Based Tests

Test audio properties with fast-check:

```typescript
// **Feature: yorumajo-frontend, Property 27: BGM loops and crossfades**
it("should loop BGM continuously", () => {
  fc.assert(
    fc.property(fc.constantFrom("bg_music_yoromajo_main_loop", "bg_music_yoromajo_ritual_loop"), (trackId) => {
      audioService.playBgm(trackId, true);
      
      // Verify loop is enabled
      expect(audioService.bgmChannel?.loop()).toBe(true);
    })
  );
});

// **Feature: yorumajo-frontend, Property 28: Voice playback ducks BGM**
it("should duck BGM by 6dB when voice plays", () => {
  fc.assert(
    fc.property(fc.string(), (voiceText) => {
      audioService.playBgm("bg_music_yoromajo_main_loop");
      const initialVolume = 1.0;
      
      audioService.synthesizeAndPlay(voiceText);
      
      const duckedVolume = audioService.bgmChannel?.volume();
      expect(duckedVolume).toBeCloseTo(initialVolume * 0.5, 2);
    })
  );
});
```

---

## Performance Optimization

### Audio Preloading

Preload critical audio on app initialization:

```typescript
const criticalAudio = [
  "bg_music_yoromajo_main_loop",
  "ym_entrance_01",
  "sfx_card_flash",
  "sfx_transition_rain_swipe",
];

await audioService.preloadAudio(criticalAudio);
```

### Lazy Loading

Load non-critical audio on demand:

```typescript
// Load deep mode voices only when deep mode selected
if (mode === "deep") {
  await audioService.loadDeepModeVoices();
}
```

### Memory Management

Clean up audio resources when no longer needed:

```typescript
// Stop and unload BGM when changing tracks
audioService.stopBgm();
audioService.bgmChannel?.unload();
```

---

## Browser Compatibility

### Autoplay Policy

Modern browsers block autoplay without user interaction:

```typescript
// Wait for user interaction before playing audio
const handleModeSelect = async (mode: string) => {
  // This is triggered by user click, so autoplay is allowed
  await audioService.playBgm("bg_music_yoromajo_main_loop");
  await startSession(mode);
};
```

### Audio Format Support

Use multiple formats for compatibility:

```typescript
const howl = new Howl({
  src: [
    "audio/bg_music.mp3",  // Primary format
    "audio/bg_music.webm", // Fallback for Firefox
    "audio/bg_music.ogg",  // Fallback for older browsers
  ],
});
```

### iOS Considerations

iOS requires special handling:

```typescript
// Unlock audio on iOS
document.addEventListener("touchstart", () => {
  const silent = new Howl({
    src: ["data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAADhAC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAA4T/////////////////"],
    volume: 0,
  });
  silent.play();
}, { once: true });
```

---

## Troubleshooting

### Audio Not Playing

**Symptoms**: No sound, silent playback

**Causes**:
1. Browser autoplay policy blocking
2. Audio files not loaded
3. Volume set to 0
4. Audio context suspended

**Solutions**:
```typescript
// Check audio context state
if (Howler.ctx.state === "suspended") {
  await Howler.ctx.resume();
}

// Verify audio is loaded
if (!audioService.audioInitialized) {
  await audioService.initialize();
}

// Check volume
console.log("BGM volume:", audioService.bgmChannel?.volume());
```

---

### TTS Synthesis Failed

**Symptoms**: Voice not playing, error in console

**Causes**:
1. Invalid ElevenLabs API key
2. API quota exceeded
3. Network error
4. Invalid text input

**Solutions**:
```typescript
try {
  await ttsService.synthesize(text);
} catch (error) {
  if (error.status === 401) {
    console.error("Invalid API key");
  } else if (error.status === 429) {
    console.error("API quota exceeded");
  } else {
    console.error("TTS synthesis failed:", error);
  }
  
  // Fallback to text display
  showTextOverlay(text);
}
```

---

### Audio Crackling/Stuttering

**Symptoms**: Choppy audio, glitches

**Causes**:
1. Too many concurrent sounds
2. CPU overload
3. Large audio files
4. Network latency (streaming)

**Solutions**:
```typescript
// Reduce concurrent SFX
audioService.maxConcurrentSfx = 2;

// Preload audio files
await audioService.preloadAudio(criticalResources);

// Use compressed audio formats
// Convert to MP3 with lower bitrate (128kbps)
```

---

## Summary

The audio system provides:

- **4-channel architecture** for organized audio management
- **BGM ducking** for clear voice playback
- **Concurrency limiting** to prevent audio overload
- **Cooldown system** for whispers
- **ElevenLabs TTS integration** for dynamic witch voice
- **Speed adjustment** for persona snapshot readability
- **Resource preloading** for smooth playback
- **Error handling** with text-only fallback
- **Browser compatibility** with autoplay policy handling

For audio resource management, see `public/assets/yorumajo_resources.json`.

For TTS configuration, see `.env.local` (`VITE_ELEVENLABS_API_KEY`).
