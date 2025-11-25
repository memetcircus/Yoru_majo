/**
 * Storage Service Tests
 * 
 * Property-based tests for session persistence functionality.
 * Tests Properties 45 and 49 from the design document.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let storageService: StorageService;

  beforeEach(() => {
    storageService = new StorageService();
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  describe('Unit Tests', () => {
    it('should save and retrieve session ID', () => {
      const sessionId = 'test-session-123';
      storageService.saveSessionId(sessionId);
      const retrieved = storageService.getSessionId();
      expect(retrieved).toBe(sessionId);
    });

    it('should return null when no session ID is stored', () => {
      const retrieved = storageService.getSessionId();
      expect(retrieved).toBeNull();
    });

    it('should clear session ID', () => {
      const sessionId = 'test-session-456';
      storageService.saveSessionId(sessionId);
      storageService.clearSessionId();
      const retrieved = storageService.getSessionId();
      expect(retrieved).toBeNull();
    });

    it('should overwrite existing session ID', () => {
      storageService.saveSessionId('old-session');
      storageService.saveSessionId('new-session');
      const retrieved = storageService.getSessionId();
      expect(retrieved).toBe('new-session');
    });
  });

  describe('Property-Based Tests', () => {
    /**
     * **Feature: yorumajo-frontend, Property 45: Session start persists to storage**
     * **Validates: Requirements 12.1**
     * 
     * For any valid session ID string, saving it to storage should allow
     * retrieval of the same session ID.
     */
    it('Property 45: Session start persists to storage', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }), // Generate random session IDs
          (sessionId) => {
            // Clear storage before test
            localStorage.clear();
            
            // Save session ID
            storageService.saveSessionId(sessionId);
            
            // Retrieve and verify
            const retrieved = storageService.getSessionId();
            expect(retrieved).toBe(sessionId);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * **Feature: yorumajo-frontend, Property 49: Session completion clears storage**
     * **Validates: Requirements 12.5**
     * 
     * For any session ID that has been saved, clearing the storage should
     * result in getSessionId returning null.
     */
    it('Property 49: Session completion clears storage', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }), // Generate random session IDs
          (sessionId) => {
            // Clear storage before test
            localStorage.clear();
            
            // Save session ID
            storageService.saveSessionId(sessionId);
            
            // Verify it was saved
            expect(storageService.getSessionId()).toBe(sessionId);
            
            // Clear storage
            storageService.clearSessionId();
            
            // Verify it was cleared
            const retrieved = storageService.getSessionId();
            expect(retrieved).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Additional property: Multiple save/clear cycles should work correctly
     * 
     * For any sequence of session IDs, repeatedly saving and clearing
     * should maintain correct state.
     */
    it('Property: Multiple save/clear cycles maintain correctness', () => {
      fc.assert(
        fc.property(
          fc.array(fc.string({ minLength: 1, maxLength: 50 }), { minLength: 1, maxLength: 10 }),
          (sessionIds) => {
            // Clear storage before test
            localStorage.clear();
            
            // Test each session ID in sequence
            for (const sessionId of sessionIds) {
              // Save
              storageService.saveSessionId(sessionId);
              expect(storageService.getSessionId()).toBe(sessionId);
              
              // Clear
              storageService.clearSessionId();
              expect(storageService.getSessionId()).toBeNull();
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Additional property: Overwriting session IDs should work correctly
     * 
     * For any two different session IDs, saving the second should
     * overwrite the first.
     */
    it('Property: Overwriting session IDs works correctly', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc.string({ minLength: 1, maxLength: 50 }),
          (sessionId1, sessionId2) => {
            // Clear storage before test
            localStorage.clear();
            
            // Save first session ID
            storageService.saveSessionId(sessionId1);
            expect(storageService.getSessionId()).toBe(sessionId1);
            
            // Save second session ID (overwrite)
            storageService.saveSessionId(sessionId2);
            const retrieved = storageService.getSessionId();
            
            // Should retrieve the second session ID
            expect(retrieved).toBe(sessionId2);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
