/**
 * TransitionScreen Property Tests
 * 
 * **Feature: yorumajo-frontend, Property 12: Transition loads next round**
 * 
 * Tests that transition correctly loads the next round or navigates to interpretation
 * based on whether more rounds remain.
 * 
 * Validates: Requirements 3.3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { TransitionScreen } from './TransitionScreen';
import { useSessionStore } from '../../stores/sessionStore';
import { useUiStore } from '../../stores/uiStore';
import { audioService } from '../../services/audio.service';
import fc from 'fast-check';

// Mock audio service
vi.mock('../../services/audio.service', () => ({
  audioService: {
    playSfx: vi.fn(),
    playVoice: vi.fn(),
  },
}));

describe('TransitionScreen Property Tests', () => {
  beforeEach(() => {
    // Reset stores before each test
    useSessionStore.getState().clearSession();
    useUiStore.getState().resetUiState();
    vi.clearAllMocks();
    // Use fake timers for property tests to speed them up
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  /**
   * Property 12: Transition loads next round
   * 
   * For any transition, the component should play the animation, play SFX,
   * and call the onComplete callback after the animation finishes.
   * The actual navigation logic is handled by the parent component/hook.
   */
  it('Property 12: Transition completes and calls onComplete callback', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate random number to test consistency
        fc.integer({ min: 1, max: 100 }),
        async (_randomValue) => {
          // Reset mocks
          vi.clearAllMocks();

          // Render transition screen with onComplete callback
          const handleComplete = vi.fn();

          render(<TransitionScreen onComplete={handleComplete} />);

          // Verify: Transition SFX was played immediately
          expect(audioService.playSfx).toHaveBeenCalledWith('sfx/sfx_transition_rain_swipe.mp3');
          expect(audioService.playSfx).toHaveBeenCalledTimes(1);

          // Initially onComplete should not be called
          expect(handleComplete).not.toHaveBeenCalled();

          // Fast-forward through the animation (300ms frost + 1000ms blackout = 1300ms)
          await act(async () => {
            vi.advanceTimersByTime(1300);
          });

          // Verify: onComplete was called exactly once
          expect(handleComplete).toHaveBeenCalledTimes(1);
        }
      ),
      { numRuns: 100 } // Run 100 iterations with fake timers (fast)
    );
  });

  /**
   * Property 12b: Transition animation timing is consistent
   * 
   * For any transition, the animation should complete after exactly 1300ms
   * (300ms frost + 1000ms blackout), regardless of the order of execution.
   */
  it('Property 12b: Transition animation timing is consistent', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate random time advances to test timing precision
        fc.record({
          beforeFrost: fc.integer({ min: 0, max: 299 }),
          beforeBlackout: fc.integer({ min: 300, max: 1299 }),
        }),
        async ({ beforeFrost, beforeBlackout }) => {
          // Reset mocks
          vi.clearAllMocks();

          const handleComplete = vi.fn();
          const { unmount } = render(<TransitionScreen onComplete={handleComplete} />);

          // Advance to before frost completes
          await act(async () => {
            vi.advanceTimersByTime(beforeFrost);
          });
          expect(handleComplete).not.toHaveBeenCalled();

          // Advance to before blackout completes
          await act(async () => {
            vi.advanceTimersByTime(beforeBlackout - beforeFrost);
          });
          expect(handleComplete).not.toHaveBeenCalled();

          // Advance to exactly 1300ms
          await act(async () => {
            vi.advanceTimersByTime(1300 - beforeBlackout);
          });

          // Now onComplete should be called
          expect(handleComplete).toHaveBeenCalledTimes(1);

          // Cleanup
          unmount();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Unit test: Transition plays SFX on mount
   */
  it('plays transition SFX when component mounts', () => {
    const onComplete = vi.fn();
    render(<TransitionScreen onComplete={onComplete} />);

    expect(audioService.playSfx).toHaveBeenCalledWith('sfx/sfx_transition_rain_swipe.mp3');
    expect(audioService.playSfx).toHaveBeenCalledTimes(1);
  });

  /**
   * Unit test: Transition calls onComplete after animation
   */
  it('calls onComplete callback after animation completes', async () => {
    const onComplete = vi.fn();
    render(<TransitionScreen onComplete={onComplete} />);

    // Initially not called
    expect(onComplete).not.toHaveBeenCalled();

    // Fast-forward through animation (1300ms)
    await act(async () => {
      vi.advanceTimersByTime(1300);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  /**
   * Unit test: Transition animation phases
   */
  it('transitions through frost and blackout phases', async () => {
    const onComplete = vi.fn();
    const { container } = render(<TransitionScreen onComplete={onComplete} />);

    // Initially in frost phase
    const frostOverlay = container.querySelector('.transition-frost');
    expect(frostOverlay).toHaveClass('active');

    // Fast-forward to after frost phase (300ms)
    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    // Should now be in blackout phase
    const blackoutOverlay = container.querySelector('.transition-blackout');
    expect(blackoutOverlay).toHaveClass('active');
  });
});
