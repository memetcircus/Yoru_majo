import { describe, it, expect, beforeEach, vi } from 'vitest';
import { analyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  beforeEach(() => {
    // Clear analytics data before each test
    analyticsService.clear();
  });

  it('should track events', () => {
    analyticsService.trackEvent('session', 'test_event', 'test_label', 123);
    
    const events = analyticsService.getEvents();
    expect(events).toHaveLength(1);
    expect(events[0].category).toBe('session');
    expect(events[0].action).toBe('test_event');
    expect(events[0].label).toBe('test_label');
    expect(events[0].value).toBe(123);
  });

  it('should track errors', () => {
    const testError = new Error('Test error');
    analyticsService.trackError(testError, 'component stack', { context: 'test' });
    
    const errors = analyticsService.getErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toBe('Test error');
    expect(errors[0].componentStack).toBe('component stack');
  });

  it('should track session start', () => {
    analyticsService.trackSessionStart('normal', 'session-123');
    
    const events = analyticsService.getEvents();
    expect(events).toHaveLength(1);
    expect(events[0].action).toBe('session_start');
    expect(events[0].label).toBe('normal');
  });

  it('should track screen views', () => {
    analyticsService.trackScreenView('splash', { test: 'data' });
    
    const events = analyticsService.getEvents();
    expect(events).toHaveLength(1);
    expect(events[0].action).toBe('screen_view');
    expect(events[0].label).toBe('splash');
  });

  it('should provide session summary', () => {
    analyticsService.trackScreenView('splash');
    analyticsService.trackScreenView('mirror_round');
    analyticsService.trackError(new Error('test'));
    
    const summary = analyticsService.getSessionSummary();
    expect(summary.eventCount).toBe(3); // 2 screen views + 1 error event
    expect(summary.errorCount).toBe(1);
    expect(summary.screenViews).toEqual(['splash', 'mirror_round']);
  });

  it('should clear data', () => {
    analyticsService.trackEvent('session', 'test');
    analyticsService.trackError(new Error('test'));
    
    // trackError creates both an error entry and an event entry
    expect(analyticsService.getEvents()).toHaveLength(2);
    expect(analyticsService.getErrors()).toHaveLength(1);
    
    analyticsService.clear();
    
    expect(analyticsService.getEvents()).toHaveLength(0);
    expect(analyticsService.getErrors()).toHaveLength(0);
  });

  it('should export data as JSON', () => {
    analyticsService.trackEvent('session', 'test');
    
    const exported = analyticsService.exportData();
    const parsed = JSON.parse(exported);
    
    expect(parsed).toHaveProperty('summary');
    expect(parsed).toHaveProperty('events');
    expect(parsed).toHaveProperty('errors');
  });
});
