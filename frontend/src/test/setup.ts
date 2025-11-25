import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock AudioContext for audio-related tests
class MockAudioContext {
  destination = {};
  sampleRate = 44100;
  currentTime = 0;
  state = 'running';

  createBufferSource() {
    return {
      buffer: null,
      playbackRate: { value: 1.0 },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      disconnect: vi.fn(),
    };
  }

  createGain() {
    return {
      gain: {
        value: 1.0,
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
  }

  decodeAudioData(arrayBuffer: ArrayBuffer): Promise<AudioBuffer> {
    return Promise.resolve({
      duration: 1.0,
      length: 44100,
      numberOfChannels: 1,
      sampleRate: 44100,
      getChannelData: () => new Float32Array(44100),
    } as AudioBuffer);
  }

  close() {
    return Promise.resolve();
  }

  resume() {
    return Promise.resolve();
  }

  suspend() {
    return Promise.resolve();
  }
}

// Mock OfflineAudioContext
class MockOfflineAudioContext extends MockAudioContext {
  constructor(
    public numberOfChannels: number,
    public length: number,
    public sampleRate: number
  ) {
    super();
  }

  startRendering(): Promise<AudioBuffer> {
    return Promise.resolve({
      duration: this.length / this.sampleRate,
      length: this.length,
      numberOfChannels: this.numberOfChannels,
      sampleRate: this.sampleRate,
      getChannelData: () => new Float32Array(this.length),
    } as AudioBuffer);
  }
}

// Set up global mocks
(global as any).AudioContext = MockAudioContext;
(global as any).OfflineAudioContext = MockOfflineAudioContext;
(global as any).webkitAudioContext = MockAudioContext;

// Cleanup after each test case
afterEach(() => {
  cleanup();
});
