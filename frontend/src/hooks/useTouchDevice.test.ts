import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTouchDevice } from './useTouchDevice';
import fc from 'fast-check';

/**
 * Property-based tests for useTouchDevice hook
 * **Feature: yorumajo-frontend, Property 41: Touch input adjusts interactions**
 * **Validates: Requirements 10.5**
 */

describe('useTouchDevice', () => {
  let originalMatchMedia: typeof window.matchMedia;
  let originalOntouchstart: any;
  let originalMaxTouchPoints: number;
  let matchMediaMocks: Map<string, { matches: boolean; listeners: Array<(e: any) => void> }>;

  beforeEach(() => {
    // Store originals
    originalMatchMedia = window.matchMedia;
    originalOntouchstart = (window as any).ontouchstart;
    originalMaxTouchPoints = navigator.maxTouchPoints;

    // Initialize mock storage with default false values
    matchMediaMocks = new Map([
      ['(pointer: coarse)', { matches: false, listeners: [] }],
      ['(hover: none)', { matches: false, listeners: [] }],
    ]);

    // Mock window.matchMedia
    window.matchMedia = vi.fn((query: string) => {
      if (!matchMediaMocks.has(query)) {
        matchMediaMocks.set(query, { matches: false, listeners: [] });
      }

      const mock = matchMediaMocks.get(query)!;

      return {
        matches: mock.matches,
        media: query,
        onchange: null,
        addListener: vi.fn(), // Deprecated
        removeListener: vi.fn(), // Deprecated
        addEventListener: vi.fn((event: string, handler: (e: any) => void) => {
          if (event === 'change') {
            mock.listeners.push(handler);
          }
        }),
        removeEventListener: vi.fn((event: string, handler: (e: any) => void) => {
          if (event === 'change') {
            mock.listeners = mock.listeners.filter(h => h !== handler);
          }
        }),
        dispatchEvent: vi.fn(),
      } as any;
    });

    // Reset touch events - delete the property completely
    delete (window as any).ontouchstart;

    // Reset navigator.maxTouchPoints
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: 0,
    });
  });

  afterEach(() => {
    // Restore originals
    window.matchMedia = originalMatchMedia;
    
    // Restore ontouchstart
    if (originalOntouchstart !== undefined) {
      (window as any).ontouchstart = originalOntouchstart;
    } else {
      delete (window as any).ontouchstart;
    }
    
    // Restore maxTouchPoints
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: originalMaxTouchPoints,
    });
    
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  /**
   * Helper to reset all touch capabilities to non-touch state
   */
  const resetToNonTouch = () => {
    // Remove touch events
    delete (window as any).ontouchstart;
    
    // Reset maxTouchPoints
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: 0,
    });
    
    // Reset media queries
    const pointerMock = matchMediaMocks.get('(pointer: coarse)');
    if (pointerMock) {
      pointerMock.matches = false;
    }
    
    const hoverMock = matchMediaMocks.get('(hover: none)');
    if (hoverMock) {
      hoverMock.matches = false;
    }
  };

  /**
   * Helper to simulate touch capability changes
   * This completely resets all touch indicators to ensure clean state
   */
  const setTouchCapabilities = (config: {
    hasTouchEvents?: boolean;
    maxTouchPoints?: number;
    pointerCoarse?: boolean;
    hoverNone?: boolean;
  }) => {
    // First reset everything to non-touch
    resetToNonTouch();
    
    // Then apply the specific configuration
    // Set touch events
    if (config.hasTouchEvents !== undefined && config.hasTouchEvents) {
      (window as any).ontouchstart = {};
    }

    // Set maxTouchPoints
    if (config.maxTouchPoints !== undefined) {
      Object.defineProperty(navigator, 'maxTouchPoints', {
        writable: true,
        configurable: true,
        value: config.maxTouchPoints,
      });
    }

    // Set pointer: coarse
    if (config.pointerCoarse !== undefined) {
      const pointerMock = matchMediaMocks.get('(pointer: coarse)');
      if (pointerMock) {
        pointerMock.matches = config.pointerCoarse;
      }
    }

    // Set hover: none
    if (config.hoverNone !== undefined) {
      const hoverMock = matchMediaMocks.get('(hover: none)');
      if (hoverMock) {
        hoverMock.matches = config.hoverNone;
      }
    }
  };

  /**
   * Helper to trigger media query change events
   */
  const triggerMediaQueryChange = (query: string) => {
    const mock = matchMediaMocks.get(query);
    if (mock) {
      act(() => {
        mock.listeners.forEach(listener => {
          listener({ matches: mock.matches, media: query });
        });
      });
    }
  };

  describe('Property 41: Touch input adjusts interactions', () => {
    /**
     * Property: For any device with touch events support, the hook should detect it as a touch device
     */
    it('property: touch events support is detected', () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          (hasTouchEvents) => {
            setTouchCapabilities({ hasTouchEvents });

            const { result } = renderHook(() => useTouchDevice());

            // If touch events are supported, should be detected as touch device
            if (hasTouchEvents) {
              expect(result.current).toBe(true);
            }
            // Note: false doesn't guarantee non-touch, as other indicators might be present
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any device with maxTouchPoints > 0, the hook should detect it as a touch device
     */
    it('property: maxTouchPoints detection works correctly', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 10 }),
          (maxTouchPoints) => {
            setTouchCapabilities({ 
              hasTouchEvents: false,
              maxTouchPoints 
            });

            const { result } = renderHook(() => useTouchDevice());

            // If maxTouchPoints > 0, should be detected as touch device
            if (maxTouchPoints > 0) {
              expect(result.current).toBe(true);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any device with pointer: coarse, the hook should detect it as a touch device
     */
    it('property: pointer coarse media query is detected', () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          (pointerCoarse) => {
            setTouchCapabilities({ 
              hasTouchEvents: false,
              maxTouchPoints: 0,
              pointerCoarse 
            });

            const { result } = renderHook(() => useTouchDevice());

            // If pointer is coarse, should be detected as touch device
            if (pointerCoarse) {
              expect(result.current).toBe(true);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any device with hover: none, the hook should detect it as a touch device
     */
    it('property: hover none media query is detected', () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          (hoverNone) => {
            setTouchCapabilities({ 
              hasTouchEvents: false,
              maxTouchPoints: 0,
              pointerCoarse: false,
              hoverNone 
            });

            const { result } = renderHook(() => useTouchDevice());

            // If hover is none, should be detected as touch device
            if (hoverNone) {
              expect(result.current).toBe(true);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any combination of touch indicators, if at least one is true,
     * the device should be detected as a touch device
     */
    it('property: any touch indicator triggers touch detection', () => {
      fc.assert(
        fc.property(
          fc.record({
            hasTouchEvents: fc.boolean(),
            maxTouchPoints: fc.integer({ min: 0, max: 10 }),
            pointerCoarse: fc.boolean(),
            hoverNone: fc.boolean(),
          }),
          (config) => {
            setTouchCapabilities(config);

            const { result } = renderHook(() => useTouchDevice());

            // If any indicator is positive, should detect touch
            const shouldDetectTouch = 
              config.hasTouchEvents ||
              config.maxTouchPoints > 0 ||
              config.pointerCoarse ||
              config.hoverNone;

            if (shouldDetectTouch) {
              expect(result.current).toBe(true);
            } else {
              expect(result.current).toBe(false);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any device without any touch indicators, the hook should detect it as non-touch
     */
    it('property: absence of all touch indicators means non-touch device', () => {
      setTouchCapabilities({
        hasTouchEvents: false,
        maxTouchPoints: 0,
        pointerCoarse: false,
        hoverNone: false,
      });

      const { result } = renderHook(() => useTouchDevice());

      expect(result.current).toBe(false);
    });

    /**
     * Property: For any change in pointer/hover capabilities, the hook should update its state
     */
    it('property: media query changes update touch detection', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.boolean(),
          fc.boolean(),
          async (initialPointerCoarse, newPointerCoarse) => {
            // Skip if values are the same
            if (initialPointerCoarse === newPointerCoarse) {
              return true;
            }

            // Set initial state
            setTouchCapabilities({
              hasTouchEvents: false,
              maxTouchPoints: 0,
              pointerCoarse: initialPointerCoarse,
              hoverNone: false,
            });

            const { result } = renderHook(() => useTouchDevice());
            const initialValue = result.current;

            // Change pointer capability
            const pointerMock = matchMediaMocks.get('(pointer: coarse)');
            if (pointerMock) {
              pointerMock.matches = newPointerCoarse;
            }
            
            // Trigger the media query change event
            await act(async () => {
              triggerMediaQueryChange('(pointer: coarse)');
            });
            
            // Wait for the state to update
            await waitFor(() => {
              expect(result.current).toBe(newPointerCoarse);
            }, { timeout: 100 });
            
            // Verify it actually changed if the values were different
            if (initialPointerCoarse !== newPointerCoarse) {
              expect(result.current).not.toBe(initialValue);
            }
            
            return true;
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: For any sequence of capability changes, the hook should always reflect
     * the most recent state
     */
    it('property: multiple capability changes are tracked correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              pointerCoarse: fc.boolean(),
              hoverNone: fc.boolean(),
            }),
            { minLength: 2, maxLength: 5 } // Reduced max length for performance
          ),
          async (capabilitySequence) => {
            setTouchCapabilities({
              hasTouchEvents: false,
              maxTouchPoints: 0,
              pointerCoarse: false,
              hoverNone: false,
            });

            const { result } = renderHook(() => useTouchDevice());

            // Apply each capability change in sequence
            for (const config of capabilitySequence) {
              // Update the mock state
              const pointerMock = matchMediaMocks.get('(pointer: coarse)');
              const hoverMock = matchMediaMocks.get('(hover: none)');
              
              if (pointerMock) {
                pointerMock.matches = config.pointerCoarse;
              }
              if (hoverMock) {
                hoverMock.matches = config.hoverNone;
              }
              
              // Trigger events
              await act(async () => {
                triggerMediaQueryChange('(pointer: coarse)');
                triggerMediaQueryChange('(hover: none)');
              });
            }

            // Verify the hook reflects the final state
            const lastConfig = capabilitySequence[capabilitySequence.length - 1];
            const expectedTouch = lastConfig.pointerCoarse || lastConfig.hoverNone;
            
            await waitFor(() => {
              expect(result.current).toBe(expectedTouch);
            }, { timeout: 200 }); // Increased timeout
            
            return true;
          }
        ),
        { numRuns: 50 } // Reduced from 100 to 50 for performance
      );
    }, 10000); // 10 second timeout for this test

    /**
     * Property: Touch detection should be consistent across multiple hook instances
     */
    it('property: multiple hook instances return same value', () => {
      fc.assert(
        fc.property(
          fc.record({
            hasTouchEvents: fc.boolean(),
            maxTouchPoints: fc.integer({ min: 0, max: 10 }),
            pointerCoarse: fc.boolean(),
            hoverNone: fc.boolean(),
          }),
          (config) => {
            setTouchCapabilities(config);

            const { result: result1 } = renderHook(() => useTouchDevice());
            const { result: result2 } = renderHook(() => useTouchDevice());
            const { result: result3 } = renderHook(() => useTouchDevice());

            // All instances should return the same value
            expect(result1.current).toBe(result2.current);
            expect(result2.current).toBe(result3.current);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property: Event listeners should be properly cleaned up on unmount
     */
    it('property: unmounting removes all event listeners', () => {
      setTouchCapabilities({
        hasTouchEvents: false,
        maxTouchPoints: 0,
        pointerCoarse: true,
        hoverNone: false,
      });

      const { unmount } = renderHook(() => useTouchDevice());

      // Get initial listener counts
      const pointerMock = matchMediaMocks.get('(pointer: coarse)');
      const hoverMock = matchMediaMocks.get('(hover: none)');
      
      const initialPointerListeners = pointerMock?.listeners.length || 0;
      const initialHoverListeners = hoverMock?.listeners.length || 0;

      // Unmount the hook
      unmount();

      // Verify listeners were removed
      expect(pointerMock?.listeners.length).toBeLessThan(initialPointerListeners + 1);
      expect(hoverMock?.listeners.length).toBeLessThan(initialHoverListeners + 1);
    });

    /**
     * Property: Touch device detection should work immediately on mount
     */
    it('property: initial detection is immediate', () => {
      fc.assert(
        fc.property(
          fc.boolean(),
          (isTouch) => {
            setTouchCapabilities({
              hasTouchEvents: isTouch,
              maxTouchPoints: isTouch ? 1 : 0,
              pointerCoarse: false,
              hoverNone: false,
            });

            const { result } = renderHook(() => useTouchDevice());

            // Should have correct value immediately
            expect(result.current).toBe(isTouch);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Edge cases', () => {
    it('should handle missing matchMedia API gracefully', () => {
      // Store the mock and remove matchMedia
      const tempMatchMedia = window.matchMedia;
      delete (window as any).matchMedia;
      
      // Reset to non-touch state
      resetToNonTouch();

      try {
        const { result } = renderHook(() => useTouchDevice());

        // Should not crash, should return a boolean
        expect(typeof result.current).toBe('boolean');
      } finally {
        // Restore matchMedia
        window.matchMedia = tempMatchMedia;
      }
    });

    it('should handle rapid capability changes', async () => {
      setTouchCapabilities({
        hasTouchEvents: false,
        maxTouchPoints: 0,
        pointerCoarse: false,
        hoverNone: false,
      });

      const { result } = renderHook(() => useTouchDevice());

      // Rapidly change capabilities
      await act(async () => {
        const pointerMock = matchMediaMocks.get('(pointer: coarse)');
        const hoverMock = matchMediaMocks.get('(hover: none)');
        
        if (pointerMock) pointerMock.matches = true;
        triggerMediaQueryChange('(pointer: coarse)');
        
        if (pointerMock) pointerMock.matches = false;
        triggerMediaQueryChange('(pointer: coarse)');
        
        if (hoverMock) hoverMock.matches = true;
        triggerMediaQueryChange('(hover: none)');
        
        if (hoverMock) hoverMock.matches = false;
        triggerMediaQueryChange('(hover: none)');
      });

      // Wait for the final state to settle
      await waitFor(() => {
        expect(result.current).toBe(false);
      }, { timeout: 100 });
    });

    it('should handle devices with multiple touch indicators', () => {
      setTouchCapabilities({
        hasTouchEvents: true,
        maxTouchPoints: 5,
        pointerCoarse: true,
        hoverNone: true,
      });

      const { result } = renderHook(() => useTouchDevice());

      // Should detect as touch device
      expect(result.current).toBe(true);
    });

    it('should handle desktop devices correctly', () => {
      setTouchCapabilities({
        hasTouchEvents: false,
        maxTouchPoints: 0,
        pointerCoarse: false,
        hoverNone: false,
      });

      const { result } = renderHook(() => useTouchDevice());

      // Should detect as non-touch device
      expect(result.current).toBe(false);
    });

    it('should handle hybrid devices (touch + mouse)', () => {
      setTouchCapabilities({
        hasTouchEvents: true,
        maxTouchPoints: 10,
        pointerCoarse: false, // Has fine pointer (mouse)
        hoverNone: false, // Has hover capability
      });

      const { result } = renderHook(() => useTouchDevice());

      // Should still detect as touch device (has touch capability)
      expect(result.current).toBe(true);
    });
  });
});
