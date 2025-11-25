/**
 * Property-based tests for VoiceIndicator component
 * **Feature: yorumajo-frontend, Property 44: Voice playback shows indicator**
 * 
 * Tests that voice playback properly displays a visual indicator.
 * 
 * Requirements: 11.4
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VoiceIndicator } from './VoiceIndicator';
import { useAudioStore } from '../stores/audioStore';

describe('Property 44: Voice playback shows indicator', () => {
  beforeEach(() => {
    // Reset audio store before each test
    useAudioStore.getState().resetAudioState();
  });

  it('should not render when voice is not playing', () => {
    const { container } = render(<VoiceIndicator />);
    
    // Should not render anything when voice is not playing
    expect(container.firstChild).toBeNull();
  });

  it('should render when voice is playing', () => {
    // Set voice playing to true
    useAudioStore.getState().setVoicePlaying(true);
    
    render(<VoiceIndicator />);
    
    // Should render the indicator
    const indicator = screen.getByRole('status');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveAttribute('aria-live', 'polite');
    expect(indicator).toHaveAttribute('aria-label', 'Witch is speaking');
  });

  it('should display "The witch speaks..." text when voice is playing', () => {
    // Set voice playing to true
    useAudioStore.getState().setVoicePlaying(true);
    
    render(<VoiceIndicator />);
    
    // Should display the text
    expect(screen.getByText('The witch speaks...')).toBeInTheDocument();
  });

  it('should show waveform animation when voice is playing', () => {
    // Set voice playing to true
    useAudioStore.getState().setVoicePlaying(true);
    
    const { container } = render(<VoiceIndicator />);
    
    // Should render the waveform SVG
    const waveform = container.querySelector('.voice-indicator__waveform');
    expect(waveform).toBeInTheDocument();
    
    // Should have animated bars
    const bars = container.querySelectorAll('.voice-indicator__bar');
    expect(bars.length).toBe(6);
  });

  it('should hide when voice playback stops', () => {
    // Set voice playing to true
    useAudioStore.getState().setVoicePlaying(true);
    
    const { container, rerender } = render(<VoiceIndicator />);
    
    // Should be visible
    expect(container.firstChild).not.toBeNull();
    
    // Stop voice playback
    useAudioStore.getState().setVoicePlaying(false);
    
    // Re-render
    rerender(<VoiceIndicator />);
    
    // Should be hidden
    expect(container.firstChild).toBeNull();
  });

  it('should respond to rapid voice state changes', () => {
    const { container, rerender } = render(<VoiceIndicator />);
    
    // Initially hidden
    expect(container.firstChild).toBeNull();
    
    // Toggle voice state multiple times
    for (let i = 0; i < 5; i++) {
      // Start voice
      useAudioStore.getState().setVoicePlaying(true);
      rerender(<VoiceIndicator />);
      expect(container.firstChild).not.toBeNull();
      
      // Stop voice
      useAudioStore.getState().setVoicePlaying(false);
      rerender(<VoiceIndicator />);
      expect(container.firstChild).toBeNull();
    }
  });

  it('should maintain indicator while voice is continuously playing', () => {
    // Set voice playing to true
    useAudioStore.getState().setVoicePlaying(true);
    
    const { container, rerender } = render(<VoiceIndicator />);
    
    // Should be visible
    expect(container.firstChild).not.toBeNull();
    
    // Re-render multiple times while voice is still playing
    for (let i = 0; i < 10; i++) {
      rerender(<VoiceIndicator />);
      expect(container.firstChild).not.toBeNull();
    }
  });
});
