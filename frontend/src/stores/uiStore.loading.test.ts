/**
 * Property-based tests for UI store loading states
 * **Feature: yorumajo-frontend, Property 42: API calls show loading state**
 * 
 * Tests that API calls properly show loading state in the UI store.
 * 
 * Requirements: 11.2
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useUiStore } from './uiStore';

describe('Property 42: API calls show loading state', () => {
  beforeEach(() => {
    // Reset store before each test
    useUiStore.getState().resetUiState();
  });

  it('should set loading to true when setLoading(true) is called', () => {
    const { setLoading, isLoading } = useUiStore.getState();
    
    // Initially not loading
    expect(isLoading).toBe(false);
    
    // Set loading to true
    setLoading(true);
    
    // Should now be loading
    expect(useUiStore.getState().isLoading).toBe(true);
  });

  it('should set loading to false when setLoading(false) is called', () => {
    const { setLoading } = useUiStore.getState();
    
    // Set loading to true first
    setLoading(true);
    expect(useUiStore.getState().isLoading).toBe(true);
    
    // Set loading to false
    setLoading(false);
    
    // Should no longer be loading
    expect(useUiStore.getState().isLoading).toBe(false);
  });

  it('should clear loading state when error is set', () => {
    const { setLoading, setError } = useUiStore.getState();
    
    // Set loading to true
    setLoading(true);
    expect(useUiStore.getState().isLoading).toBe(true);
    
    // Set an error
    setError('Test error');
    
    // Loading should be cleared
    expect(useUiStore.getState().isLoading).toBe(false);
    expect(useUiStore.getState().error).toBe('Test error');
  });

  it('should maintain loading state across multiple operations', () => {
    const { setLoading, navigateToScreen } = useUiStore.getState();
    
    // Set loading
    setLoading(true);
    expect(useUiStore.getState().isLoading).toBe(true);
    
    // Navigate to different screen
    navigateToScreen('mirror_round');
    
    // Loading state should persist (navigation doesn't clear it)
    expect(useUiStore.getState().isLoading).toBe(true);
    
    // Explicitly clear loading
    setLoading(false);
    expect(useUiStore.getState().isLoading).toBe(false);
  });

  it('should handle rapid loading state changes', () => {
    const { setLoading } = useUiStore.getState();
    
    // Rapidly toggle loading state
    for (let i = 0; i < 10; i++) {
      setLoading(true);
      expect(useUiStore.getState().isLoading).toBe(true);
      
      setLoading(false);
      expect(useUiStore.getState().isLoading).toBe(false);
    }
  });

  it('should reset loading state when UI is reset', () => {
    const { setLoading, resetUiState } = useUiStore.getState();
    
    // Set loading to true
    setLoading(true);
    expect(useUiStore.getState().isLoading).toBe(true);
    
    // Reset UI state
    resetUiState();
    
    // Loading should be reset to false
    expect(useUiStore.getState().isLoading).toBe(false);
  });
});
