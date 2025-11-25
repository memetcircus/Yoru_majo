/**
 * Analytics service for tracking user events, errors, and flow
 * 
 * This service provides a centralized way to log important events
 * for monitoring, debugging, and understanding user behavior.
 * 
 * Requirements: Monitoring
 */

export type EventCategory = 
  | 'session'
  | 'navigation'
  | 'interaction'
  | 'error'
  | 'performance'
  | 'audio';

export interface AnalyticsEvent {
  category: EventCategory;
  action: string;
  label?: string;
  value?: number;
  metadata?: Record<string, any>;
  timestamp: number;
}

export interface ErrorEvent {
  message: string;
  stack?: string;
  componentStack?: string;
  context?: Record<string, any>;
  timestamp: number;
}

class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private errors: ErrorEvent[] = [];
  private sessionStartTime: number = Date.now();
  private isEnabled: boolean = true;

  constructor() {
    // Check if analytics should be disabled (e.g., in development)
    const isDevelopment = import.meta.env.MODE === 'development';
    this.isEnabled = !isDevelopment || import.meta.env.VITE_ENABLE_ANALYTICS === 'true';

    if (this.isEnabled) {
      console.log('[Analytics] Service initialized');
    }
  }

  /**
   * Track a user event
   */
  trackEvent(
    category: EventCategory,
    action: string,
    label?: string,
    value?: number,
    metadata?: Record<string, any>
  ): void {
    if (!this.isEnabled) return;

    const event: AnalyticsEvent = {
      category,
      action,
      label,
      value,
      metadata,
      timestamp: Date.now(),
    };

    this.events.push(event);

    // Log to console in development
    if (import.meta.env.MODE === 'development') {
      console.log('[Analytics]', event);
    }

    // In production, you would send this to your analytics backend
    // Example: this.sendToBackend(event);
  }

  /**
   * Track an error
   */
  trackError(
    error: Error,
    componentStack?: string,
    context?: Record<string, any>
  ): void {
    if (!this.isEnabled) return;

    const errorEvent: ErrorEvent = {
      message: error.message,
      stack: error.stack,
      componentStack,
      context,
      timestamp: Date.now(),
    };

    this.errors.push(errorEvent);

    // Log to console
    console.error('[Analytics] Error tracked:', errorEvent);

    // Track as analytics event
    this.trackEvent('error', 'error_occurred', error.message, undefined, {
      stack: error.stack,
      componentStack,
      ...context,
    });

    // In production, you would send this to your error tracking service
    // Example: Sentry.captureException(error, { contexts: { custom: context } });
  }

  /**
   * Track session start
   */
  trackSessionStart(mode: 'normal' | 'deep', sessionId: string): void {
    this.sessionStartTime = Date.now();
    this.trackEvent('session', 'session_start', mode, undefined, { sessionId });
  }

  /**
   * Track session end
   */
  trackSessionEnd(sessionId: string, completed: boolean): void {
    const duration = Date.now() - this.sessionStartTime;
    this.trackEvent('session', 'session_end', completed ? 'completed' : 'abandoned', duration, {
      sessionId,
      durationSeconds: Math.round(duration / 1000),
    });
  }

  /**
   * Track screen navigation
   */
  trackScreenView(screenName: string, metadata?: Record<string, any>): void {
    this.trackEvent('navigation', 'screen_view', screenName, undefined, metadata);
  }

  /**
   * Track card selection
   */
  trackCardSelection(
    cardId: string,
    phase: 'fear' | 'closer',
    roundIndex: number
  ): void {
    this.trackEvent('interaction', 'card_select', `${phase}_${cardId}`, roundIndex, {
      cardId,
      phase,
      roundIndex,
    });
  }

  /**
   * Track round completion
   */
  trackRoundComplete(roundIndex: number, duration: number): void {
    this.trackEvent('interaction', 'round_complete', `round_${roundIndex}`, duration, {
      roundIndex,
      durationSeconds: Math.round(duration / 1000),
    });
  }

  /**
   * Track analysis completion
   */
  trackAnalysisComplete(
    mode: 'normal' | 'deep',
    vectorScores: Record<string, number>
  ): void {
    this.trackEvent('interaction', 'analysis_complete', mode, undefined, {
      mode,
      dominantFactors: this.getDominantFactors(vectorScores),
    });
  }

  /**
   * Track omen request
   */
  trackOmenRequest(classification: string, questionLength: number): void {
    this.trackEvent('interaction', 'omen_request', classification, questionLength, {
      classification,
      questionLength,
    });
  }

  /**
   * Track audio playback
   */
  trackAudioPlay(audioType: 'bgm' | 'voice' | 'sfx' | 'whisper', audioId: string): void {
    this.trackEvent('audio', 'audio_play', `${audioType}_${audioId}`, undefined, {
      audioType,
      audioId,
    });
  }

  /**
   * Track audio error
   */
  trackAudioError(audioType: string, audioId: string, error: string): void {
    this.trackEvent('audio', 'audio_error', `${audioType}_${audioId}`, undefined, {
      audioType,
      audioId,
      error,
    });
  }

  /**
   * Track performance metric
   */
  trackPerformance(metric: string, value: number, metadata?: Record<string, any>): void {
    this.trackEvent('performance', metric, undefined, value, metadata);
  }

  /**
   * Track API call
   */
  trackApiCall(
    endpoint: string,
    method: string,
    duration: number,
    success: boolean
  ): void {
    this.trackEvent('performance', 'api_call', `${method}_${endpoint}`, duration, {
      endpoint,
      method,
      success,
      durationMs: duration,
    });
  }

  /**
   * Get all tracked events
   */
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  /**
   * Get all tracked errors
   */
  getErrors(): ErrorEvent[] {
    return [...this.errors];
  }

  /**
   * Get session summary
   */
  getSessionSummary(): {
    duration: number;
    eventCount: number;
    errorCount: number;
    screenViews: string[];
  } {
    const duration = Date.now() - this.sessionStartTime;
    const screenViews = this.events
      .filter(e => e.category === 'navigation' && e.action === 'screen_view')
      .map(e => e.label || 'unknown');

    return {
      duration,
      eventCount: this.events.length,
      errorCount: this.errors.length,
      screenViews,
    };
  }

  /**
   * Clear all tracked data
   */
  clear(): void {
    this.events = [];
    this.errors = [];
    console.log('[Analytics] Data cleared');
  }

  /**
   * Helper: Get dominant factors from vector scores
   */
  private getDominantFactors(vectorScores: Record<string, number>): string[] {
    const sorted = Object.entries(vectorScores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([factor]) => factor);
    return sorted;
  }

  /**
   * Export analytics data for debugging
   */
  exportData(): string {
    const data = {
      summary: this.getSessionSummary(),
      events: this.events,
      errors: this.errors,
    };
    return JSON.stringify(data, null, 2);
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();
