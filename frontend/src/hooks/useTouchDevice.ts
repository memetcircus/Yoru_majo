import { useState, useEffect } from 'react';

/**
 * Hook to detect if the device supports touch input
 * Requirement 10.5: Adjust hover interactions for tap gestures
 */
export function useTouchDevice(): boolean {
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);

  useEffect(() => {
    // Check multiple indicators of touch support
    const checkTouchSupport = () => {
      // Check for touch events support
      const hasTouchEvents = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // Check for pointer events with touch capability (if matchMedia is available)
      let hasPointerTouch = false;
      let hasNoHover = false;
      
      if (typeof window.matchMedia === 'function') {
        try {
          hasPointerTouch = window.matchMedia('(pointer: coarse)').matches;
          hasNoHover = window.matchMedia('(hover: none)').matches;
        } catch (e) {
          // matchMedia might throw in some environments
          console.warn('[useTouchDevice] matchMedia failed:', e);
        }
      }
      
      return hasTouchEvents || hasPointerTouch || hasNoHover;
    };

    const isTouch = checkTouchSupport();
    console.log('[useTouchDevice] Touch device detected:', isTouch);
    setIsTouchDevice(isTouch);

    // Listen for changes in pointer/hover capabilities (if matchMedia is available)
    if (typeof window.matchMedia !== 'function') {
      return; // No cleanup needed
    }

    let pointerQuery: MediaQueryList | null = null;
    let hoverQuery: MediaQueryList | null = null;

    try {
      pointerQuery = window.matchMedia('(pointer: coarse)');
      hoverQuery = window.matchMedia('(hover: none)');
    } catch (e) {
      console.warn('[useTouchDevice] matchMedia failed during setup:', e);
      return; // No cleanup needed
    }

    const handleMediaChange = () => {
      const newIsTouch = checkTouchSupport();
      // Use functional update to avoid stale closure
      setIsTouchDevice((currentValue) => {
        if (newIsTouch !== currentValue) {
          console.log('[useTouchDevice] Touch capability changed:', newIsTouch);
          return newIsTouch;
        }
        return currentValue;
      });
    };

    // Modern browsers support addEventListener on MediaQueryList
    if (pointerQuery && pointerQuery.addEventListener) {
      pointerQuery.addEventListener('change', handleMediaChange);
    }
    if (hoverQuery && hoverQuery.addEventListener) {
      hoverQuery.addEventListener('change', handleMediaChange);
    }

    return () => {
      if (pointerQuery && pointerQuery.removeEventListener) {
        pointerQuery.removeEventListener('change', handleMediaChange);
      }
      if (hoverQuery && hoverQuery.removeEventListener) {
        hoverQuery.removeEventListener('change', handleMediaChange);
      }
    };
  }, []);

  return isTouchDevice;
}
