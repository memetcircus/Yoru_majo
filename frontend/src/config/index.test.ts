import { describe, it, expect } from 'vitest';
import { config } from './index';

describe('Configuration', () => {
  it('exports config object', () => {
    expect(config).toBeDefined();
  });

  it('has backendUrl property', () => {
    expect(config.backendUrl).toBeDefined();
    expect(typeof config.backendUrl).toBe('string');
  });

  it('has elevenLabsApiKey property', () => {
    expect(config.elevenLabsApiKey).toBeDefined();
    expect(typeof config.elevenLabsApiKey).toBe('string');
  });

  it('has environment property', () => {
    expect(config.environment).toBeDefined();
    expect(typeof config.environment).toBe('string');
  });
});
