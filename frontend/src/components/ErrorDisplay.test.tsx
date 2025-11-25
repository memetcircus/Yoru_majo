/**
 * Property-based tests for ErrorDisplay component and error handling
 * **Feature: yorumajo-frontend, Property 37: Persistent API failures show error**
 * **Feature: yorumajo-frontend, Property 39: Backend errors are parsed and displayed**
 * 
 * Tests that errors are properly displayed to users.
 * 
 * Requirements: 8.3, 8.5
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorDisplay } from './ErrorDisplay';
import { useUiStore } from '../stores/uiStore';

describe('Property 37 & 39: Error handling and display', () => {
  beforeEach(() => {
    // Reset UI store before each test
    useUiStore.getState().resetUiState();
  });

  describe('Property 37: Persistent API failures show error', () => {
    it('should not render when there is no error', () => {
      const { container } = render(<ErrorDisplay />);
      
      // Should not render anything when no error
      expect(container.firstChild).toBeNull();
    });

    it('should render when an error is set', () => {
      // Set an error
      useUiStore.getState().setError('Test error message');
      
      render(<ErrorDisplay />);
      
      // Should render the error display
      const errorDisplay = screen.getByRole('alert');
      expect(errorDisplay).toBeInTheDocument();
      expect(errorDisplay).toHaveAttribute('aria-live', 'assertive');
    });

    it('should display the error message', () => {
      const errorMessage = 'Failed to connect to server';
      
      // Set an error
      useUiStore.getState().setError(errorMessage);
      
      render(<ErrorDisplay />);
      
      // Should display the error message
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('should display "Something Went Wrong" title', () => {
      // Set an error
      useUiStore.getState().setError('Test error');
      
      render(<ErrorDisplay />);
      
      // Should display the title
      expect(screen.getByText('Something Went Wrong')).toBeInTheDocument();
    });

    it('should allow dismissing the error', () => {
      // Set an error
      useUiStore.getState().setError('Test error');
      
      const { container } = render(<ErrorDisplay />);
      
      // Should be visible
      expect(container.firstChild).not.toBeNull();
      
      // Click dismiss button
      const dismissButton = screen.getByLabelText('Dismiss error');
      fireEvent.click(dismissButton);
      
      // Error should be cleared from store
      expect(useUiStore.getState().error).toBeNull();
    });

    it('should hide after error is dismissed', () => {
      // Set an error
      useUiStore.getState().setError('Test error');
      
      const { container, rerender } = render(<ErrorDisplay />);
      
      // Should be visible
      expect(container.firstChild).not.toBeNull();
      
      // Dismiss error
      useUiStore.getState().setError(null);
      
      // Re-render
      rerender(<ErrorDisplay />);
      
      // Should be hidden
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Property 39: Backend errors are parsed and displayed', () => {
    it('should display network error messages', () => {
      const networkError = 'Unable to reach the server. Please check your internet connection.';
      
      // Set network error
      useUiStore.getState().setError(networkError);
      
      render(<ErrorDisplay />);
      
      // Should display the network error message
      expect(screen.getByText(networkError)).toBeInTheDocument();
    });

    it('should display session expiration errors', () => {
      const sessionError = 'Your session has expired. Please start a new ritual.';
      
      // Set session error
      useUiStore.getState().setError(sessionError);
      
      render(<ErrorDisplay />);
      
      // Should display the session error message
      expect(screen.getByText(sessionError)).toBeInTheDocument();
    });

    it('should display server error messages', () => {
      const serverError = 'The mirror is clouded. Please try again in a moment.';
      
      // Set server error
      useUiStore.getState().setError(serverError);
      
      render(<ErrorDisplay />);
      
      // Should display the server error message
      expect(screen.getByText(serverError)).toBeInTheDocument();
    });

    it('should display validation error messages', () => {
      const validationError = 'Invalid card selection. Please try again.';
      
      // Set validation error
      useUiStore.getState().setError(validationError);
      
      render(<ErrorDisplay />);
      
      // Should display the validation error message
      expect(screen.getByText(validationError)).toBeInTheDocument();
    });

    it('should handle multiple error updates', () => {
      const { rerender } = render(<ErrorDisplay />);
      
      // Set first error
      useUiStore.getState().setError('First error');
      rerender(<ErrorDisplay />);
      expect(screen.getByText('First error')).toBeInTheDocument();
      
      // Set second error
      useUiStore.getState().setError('Second error');
      rerender(<ErrorDisplay />);
      expect(screen.getByText('Second error')).toBeInTheDocument();
      expect(screen.queryByText('First error')).not.toBeInTheDocument();
      
      // Set third error
      useUiStore.getState().setError('Third error');
      rerender(<ErrorDisplay />);
      expect(screen.getByText('Third error')).toBeInTheDocument();
      expect(screen.queryByText('Second error')).not.toBeInTheDocument();
    });

    it('should handle long error messages', () => {
      const longError = 'This is a very long error message that contains a lot of detail about what went wrong during the API call and should be displayed properly without breaking the layout or causing any visual issues in the error display component.';
      
      // Set long error
      useUiStore.getState().setError(longError);
      
      render(<ErrorDisplay />);
      
      // Should display the full error message
      expect(screen.getByText(longError)).toBeInTheDocument();
    });

    it('should handle special characters in error messages', () => {
      const specialError = 'Error: "Invalid input" - <script>alert("test")</script>';
      
      // Set error with special characters
      useUiStore.getState().setError(specialError);
      
      render(<ErrorDisplay />);
      
      // Should display the error message (React escapes HTML by default)
      expect(screen.getByText(specialError)).toBeInTheDocument();
    });
  });

  describe('Error display behavior', () => {
    it('should clear loading state when error is set', () => {
      // Set loading to true
      useUiStore.getState().setLoading(true);
      expect(useUiStore.getState().isLoading).toBe(true);
      
      // Set an error
      useUiStore.getState().setError('Test error');
      
      // Loading should be cleared
      expect(useUiStore.getState().isLoading).toBe(false);
      expect(useUiStore.getState().error).toBe('Test error');
    });

    it('should persist error across re-renders until dismissed', () => {
      const errorMessage = 'Persistent error';
      
      // Set error
      useUiStore.getState().setError(errorMessage);
      
      const { rerender } = render(<ErrorDisplay />);
      
      // Should be visible
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      
      // Re-render multiple times
      for (let i = 0; i < 5; i++) {
        rerender(<ErrorDisplay />);
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      }
    });

    it('should clear error on navigation', () => {
      // Set error
      useUiStore.getState().setError('Test error');
      expect(useUiStore.getState().error).toBe('Test error');
      
      // Navigate to different screen
      useUiStore.getState().navigateToScreen('mirror_round');
      
      // Error should be cleared
      expect(useUiStore.getState().error).toBeNull();
    });
  });
});
