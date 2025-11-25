import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('shows loading indicator during initialization', () => {
    render(<App />);
    // Check for loading indicator
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows initialization message', () => {
    render(<App />);
    // Check for loading message during initialization
    expect(screen.getByText(/Loading resources manifest/i)).toBeInTheDocument();
  });
});
