import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useOrientation, type Orientation } from './useOrientation';
import fc from 'fast-check';

/**
 * Property-based tests for useOrientation hook
 * **Feature: yorumajo-frontend, Property 40: Orientation changes trigger re-layout**
 * **Validates: Requirements 10.4**
 */

describe('useOrientation', () => {
  let mockScreenOrientation: any;
  let orientationChangeListeners: Array<() => void> = [];
  let resizeListeners: Array<() => void> = [];

  beforeEach(() => {
    // Reset listeners
    orientationChangeListeners = [];
    resizeListeners = [];

    // Mock screen.orientation API
    mockScreenOrientation = {
      type: 'portrait-primary',
      angle: 0,
      addEventListener: vi.fn((event: string, handler: () => void) => {
        if (event === 'change') {
          orientationChangeListeners.push(handler);
        }
      }),
      removeEventListener: vi.fn((event: string, handler: () => void) => {
        if (event === 'change') {
          orientationChangeListeners = orientationChangeListeners.filter(h => h !== handler);
        }
      }),
    };

    // Mock window.screen
    Object.defineProperty(window, 'screen', {
      writable: true,
      configurable: true,
      value: {
        orientation: mockScreenOrientation,
      },
    });

    // Mock window dimensions
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });

    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 1024,
    });

    // Mock window.addEventListener for resize
    const originalAddEventListener = window.addEventListener;
    window.addEventListener = vi.fn((event: string, handler: any) => {
      if (event === 'resize') {
        resizeListeners.push(handler);
      } else {
        originalAddEventListener.call(window, event, handler);
      }
    }) as any;

    const originalRemoveEventListener = window.removeEventListener;
    window.removeEventListener = vi.fn((event: string, handler: any) => {
      if (event === 'resize') {
        resizeListeners = resizeListeners.filter(h => h !== handler);
      } else {
        originalRemoveEventListener.call(window, event, handler);
      }
    }) as any;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Helper to simulate orientation change
   */
  const simulateOrientationChange = (type: string, angle: number) => {
    mockScreenOrientation.type = type;
    mockScreenOrientation.angle = angle;
    
    // Trigger all registered listeners
    act(() => {
      orientationChangeListeners.forEach(listener => listener());
    });
  };

  /**
   * Helper to simulate window resize
   */
  const simulateResize = (width: number, height: number) => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    });

    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: height,
    });

    // Trigger all registered listeners
    act(() => {
      resizeListeners.forEach(listener => listener());
    });
  };

  describe('Property 40: Orientation changes trigger re-layout', () => {
    it('should detect initial orientation correctly', () => {
      const { result } = renderHook(() => useOrientation());

      expect(result.current.orientation).toBe('portrait');
      expect(result.current.angle).toBe(0);
    });

    /**
     * Property: For any orientation change, the hook should update its state
     * to reflect the new orientation
     */
    it('property: orientation changes update hook state', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            { type: 'portrait-primary', angle: 0, expected: 'portrait' as Orientation },
            { type: 'portrait-secondary', angle: 180, expected: 'portrait' as Orientation },
            { type: 'landscape-primary', angle: 90, expected: 'landscape' as Orientation },
            { type: 'landscape-secondary', angle: 270, expected: 'landscape' as Orientation }
          ),
          (orientationConfig) => {
            const { result } = renderHook(() => useOrientation());

            // Simulate orientation change
            simulateOrientationChange(orientationConfig.type, orientationConfig.angle);

            // Verify the hook updated to the new orientation
            expect(result.current.orientation).toBe(orientationConfig.expected);
            expect(result.current.angle).toBe(orientationConfig.angle);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any sequence of orientation changes, the hook should
     * always reflect the most recent orientation
     */
    it('property: multiple orientation changes are tracked correctly', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.constantFrom(
              { type: 'portrait-primary', angle: 0, expected: 'portrait' as Orientation },
              { type: 'landscape-primary', angle: 90, expected: 'landscape' as Orientation },
              { type: 'portrait-secondary', angle: 180, expected: 'portrait' as Orientation },
              { type: 'landscape-secondary', angle: 270, expected: 'landscape' as Orientation }
            ),
            { minLength: 2, maxLength: 10 }
          ),
          (orientationSequence) => {
            const { result } = renderHook(() => useOrientation());

            // Apply each orientation change in sequence
            orientationSequence.forEach((config) => {
              simulateOrientationChange(config.type, config.angle);
            });

            // Verify the hook reflects the final orientation
            const lastConfig = orientationSequence[orientationSequence.length - 1];
            expect(result.current.orientation).toBe(lastConfig.expected);
            expect(result.current.angle).toBe(lastConfig.angle);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any window resize that changes aspect ratio,
     * the hook should update orientation (fallback behavior)
     */
    it('property: window resize triggers orientation update (fallback)', () => {
      // Remove screen.orientation to test fallback
      Object.defineProperty(window, 'screen', {
        writable: true,
        configurable: true,
        value: {},
      });

      fc.assert(
        fc.property(
          fc.record({
            width: fc.integer({ min: 320, max: 2560 }),
            height: fc.integer({ min: 320, max: 2560 }),
          }),
          (dimensions) => {
            const { result } = renderHook(() => useOrientation());

            // Simulate resize
            simulateResize(dimensions.width, dimensions.height);

            // Verify orientation matches aspect ratio
            const expectedOrientation: Orientation = 
              dimensions.height > dimensions.width ? 'portrait' : 'landscape';
            
            expect(result.current.orientation).toBe(expectedOrientation);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Orientation changes should trigger component re-renders
     * (verified by checking that the hook returns updated values)
     */
    it('property: orientation changes cause re-renders with new values', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            { type: 'portrait-primary', angle: 0 },
            { type: 'landscape-primary', angle: 90 }
          ),
          fc.constantFrom(
            { type: 'landscape-primary', angle: 90 },
            { type: 'portrait-primary', angle: 0 }
          ),
          (initialOrientation, newOrientation) => {
            // Skip if orientations are the same
            if (initialOrientation.type === newOrientation.type) {
              return true;
            }

            // Set initial orientation
            mockScreenOrientation.type = initialOrientation.type;
            mockScreenOrientation.angle = initialOrientation.angle;

            const { result } = renderHook(() => useOrientation());
            const initialValue = result.current;

            // Change orientation
            simulateOrientationChange(newOrientation.type, newOrientation.angle);

            // Verify the value changed (indicating a re-render occurred)
            expect(result.current).not.toBe(initialValue);
            expect(result.current.angle).toBe(newOrientation.angle);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Portrait orientations (0° and 180°) should always be detected as portrait
     */
    it('property: portrait angles are always classified as portrait', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(0, 180),
          (angle) => {
            const { result } = renderHook(() => useOrientation());

            const type = angle === 0 ? 'portrait-primary' : 'portrait-secondary';
            simulateOrientationChange(type, angle);

            expect(result.current.orientation).toBe('portrait');
            expect(result.current.angle).toBe(angle);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Landscape orientations (90° and 270°) should always be detected as landscape
     */
    it('property: landscape angles are always classified as landscape', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(90, 270),
          (angle) => {
            const { result } = renderHook(() => useOrientation());

            const type = angle === 90 ? 'landscape-primary' : 'landscape-secondary';
            simulateOrientationChange(type, angle);

            expect(result.current.orientation).toBe('landscape');
            expect(result.current.angle).toBe(angle);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Event listeners should be properly cleaned up on unmount
     */
    it('property: unmounting removes all event listeners', () => {
      const { unmount } = renderHook(() => useOrientation());

      // Verify listeners were added
      expect(mockScreenOrientation.addEventListener).toHaveBeenCalled();
      expect(window.addEventListener).toHaveBeenCalled();

      // Unmount the hook
      unmount();

      // Verify listeners were removed
      expect(mockScreenOrientation.removeEventListener).toHaveBeenCalled();
      expect(window.removeEventListener).toHaveBeenCalled();
      expect(orientationChangeListeners.length).toBe(0);
      expect(resizeListeners.length).toBe(0);
    });
  });

  describe('Edge cases', () => {
    it('should handle missing screen.orientation API gracefully', () => {
      // Remove screen.orientation
      Object.defineProperty(window, 'screen', {
        writable: true,
        configurable: true,
        value: {},
      });

      const { result } = renderHook(() => useOrientation());

      // Should fall back to window dimensions
      expect(result.current.orientation).toBe('portrait'); // height > width
    });

    it('should handle rapid orientation changes', async () => {
      const { result } = renderHook(() => useOrientation());

      // Rapidly change orientation multiple times
      act(() => {
        simulateOrientationChange('landscape-primary', 90);
        simulateOrientationChange('portrait-primary', 0);
        simulateOrientationChange('landscape-primary', 90);
        simulateOrientationChange('portrait-primary', 0);
      });

      // Should reflect the final state
      await waitFor(() => {
        expect(result.current.orientation).toBe('portrait');
        expect(result.current.angle).toBe(0);
      });
    });
  });
});
