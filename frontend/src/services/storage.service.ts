/**
 * Storage Service
 * 
 * Manages session persistence using browser local storage.
 * Handles saving, retrieving, and clearing session IDs.
 * 
 * Requirements: 12.1, 12.5
 */

const SESSION_ID_KEY = 'yorumajo_session_id';

export class StorageService {
  /**
   * Save session ID to local storage
   * Requirement 12.1: Session start persists to storage
   */
  saveSessionId(sessionId: string): void {
    try {
      localStorage.setItem(SESSION_ID_KEY, sessionId);
    } catch (error) {
      console.error('Failed to save session ID to storage:', error);
      // Fail silently - storage errors shouldn't break the ritual
    }
  }

  /**
   * Retrieve session ID from local storage
   * Returns null if no session ID is stored
   */
  getSessionId(): string | null {
    try {
      return localStorage.getItem(SESSION_ID_KEY);
    } catch (error) {
      console.error('Failed to retrieve session ID from storage:', error);
      return null;
    }
  }

  /**
   * Clear session ID from local storage
   * Requirement 12.5: Session completion clears storage
   */
  clearSessionId(): void {
    try {
      localStorage.removeItem(SESSION_ID_KEY);
    } catch (error) {
      console.error('Failed to clear session ID from storage:', error);
      // Fail silently - storage errors shouldn't break the ritual
    }
  }
}

// Export singleton instance
export const storageService = new StorageService();
