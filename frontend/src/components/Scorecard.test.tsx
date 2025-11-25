import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Scorecard } from './Scorecard';

/**
 * Property-based tests for Scorecard component
 * **Feature: yorumajo-frontend, Property 15: Factor scores are fully rendered**
 * **Validates: Requirements 4.3**
 */

describe('Scorecard Component - Property Tests', () => {
  /**
   * Property 15: Factor scores are fully rendered
   * For any interpretation screen display, the frontend should render all 8 factor scores (F1-F8)
   */
  it('Property 15: All 8 factor scores are rendered', () => {
    const vectorScores = {
      V1: 2.5,
      V2: -1.3,
      V3: 0.8,
      V4: 3.2,
      V5: -2.1,
      V6: 1.5,
      V7: -0.5,
      V8: 2.8,
    };

    render(
      <Scorecard
        vectorScores={vectorScores}
        mode="normal"
        dominantFactors={['V4', 'V8']}
        rejectedFactors={['V5']}
      />
    );

    // Verify all 8 factors are rendered
    expect(screen.getByText(/F1: Hermaphrodite/i)).toBeInTheDocument();
    expect(screen.getByText(/F2: Sadist/i)).toBeInTheDocument();
    expect(screen.getByText(/F3: Epileptic/i)).toBeInTheDocument();
    expect(screen.getByText(/F4: Hysteric/i)).toBeInTheDocument();
    expect(screen.getByText(/F5: Catatonic/i)).toBeInTheDocument();
    expect(screen.getByText(/F6: Paranoid/i)).toBeInTheDocument();
    expect(screen.getByText(/F7: Depressive/i)).toBeInTheDocument();
    expect(screen.getByText(/F8: Manic/i)).toBeInTheDocument();
  });

  /**
   * Property 15: Factor scores display correct values
   */
  it('Property 15: Factor scores display correct numerical values', () => {
    const vectorScores = {
      V1: 2.5,
      V2: -1.3,
      V3: 0.8,
      V4: 3.2,
      V5: -2.1,
      V6: 1.5,
      V7: -0.5,
      V8: 2.8,
    };

    const { container } = render(
      <Scorecard
        vectorScores={vectorScores}
        mode="normal"
      />
    );

    // Verify score values are displayed
    expect(screen.getByText('2.5')).toBeInTheDocument();
    expect(screen.getByText('-1.3')).toBeInTheDocument();
    expect(screen.getByText('0.8')).toBeInTheDocument();
    expect(screen.getByText('3.2')).toBeInTheDocument();
    expect(screen.getByText('-2.1')).toBeInTheDocument();
    expect(screen.getByText('1.5')).toBeInTheDocument();
    expect(screen.getByText('-0.5')).toBeInTheDocument();
    expect(screen.getByText('2.8')).toBeInTheDocument();

    // Verify all 8 progress bars are rendered
    const progressBars = container.querySelectorAll('[role="progressbar"]');
    expect(progressBars.length).toBe(8);
  });

  /**
   * Property 15: Dominant factors are highlighted
   */
  it('Property 15: Dominant factors are highlighted correctly', () => {
    const vectorScores = {
      V1: 2.5,
      V2: -1.3,
      V3: 0.8,
      V4: 3.2,
      V5: -2.1,
      V6: 1.5,
      V7: -0.5,
      V8: 2.8,
    };

    const { container } = render(
      <Scorecard
        vectorScores={vectorScores}
        mode="deep"
        dominantFactors={['V4', 'V8']}
        rejectedFactors={['V5']}
      />
    );

    // Verify dominant badges are present
    const dominantBadges = screen.getAllByText('Dominant');
    expect(dominantBadges.length).toBe(2);

    // Verify dominant bars have correct class
    const dominantBars = container.querySelectorAll('.scorecard__bar--dominant');
    expect(dominantBars.length).toBe(2);
  });

  /**
   * Property 15: Rejected factors are highlighted
   */
  it('Property 15: Rejected factors are highlighted correctly', () => {
    const vectorScores = {
      V1: 2.5,
      V2: -1.3,
      V3: 0.8,
      V4: 3.2,
      V5: -2.1,
      V6: 1.5,
      V7: -0.5,
      V8: 2.8,
    };

    const { container } = render(
      <Scorecard
        vectorScores={vectorScores}
        mode="deep"
        dominantFactors={['V4']}
        rejectedFactors={['V2', 'V5']}
      />
    );

    // Verify rejected badges are present
    const rejectedBadges = screen.getAllByText('Rejected');
    expect(rejectedBadges.length).toBe(2);

    // Verify rejected bars have correct class
    const rejectedBars = container.querySelectorAll('.scorecard__bar--rejected');
    expect(rejectedBars.length).toBe(2);
  });

  /**
   * Property 15: Deep mode shows legend
   */
  it('Property 15: Deep mode displays legend', () => {
    const vectorScores = {
      V1: 2.5,
      V2: -1.3,
      V3: 0.8,
      V4: 3.2,
      V5: -2.1,
      V6: 1.5,
      V7: -0.5,
      V8: 2.8,
    };

    const { container } = render(
      <Scorecard
        vectorScores={vectorScores}
        mode="deep"
        dominantFactors={['V4']}
        rejectedFactors={['V5']}
      />
    );

    // Verify legend is present in deep mode
    const legend = container.querySelector('.scorecard__legend');
    expect(legend).toBeInTheDocument();

    // Verify legend items
    expect(screen.getByText('Dominant Factors')).toBeInTheDocument();
    expect(screen.getByText('Rejected Factors')).toBeInTheDocument();
  });

  /**
   * Property 15: Normal mode does not show legend
   */
  it('Property 15: Normal mode does not display legend', () => {
    const vectorScores = {
      V1: 2.5,
      V2: -1.3,
      V3: 0.8,
      V4: 3.2,
      V5: -2.1,
      V6: 1.5,
      V7: -0.5,
      V8: 2.8,
    };

    const { container } = render(
      <Scorecard
        vectorScores={vectorScores}
        mode="normal"
      />
    );

    // Verify legend is not present in normal mode
    const legend = container.querySelector('.scorecard__legend');
    expect(legend).not.toBeInTheDocument();
  });

  /**
   * Property test: Scorecard handles missing scores gracefully
   */
  it('handles missing vector scores with default value', () => {
    const vectorScores = {
      V1: 2.5,
      V2: -1.3,
      // V3 missing
      V4: 3.2,
      // V5 missing
      V6: 1.5,
      V7: -0.5,
      V8: 2.8,
    };

    const { container } = render(
      <Scorecard
        vectorScores={vectorScores}
        mode="normal"
      />
    );

    // Should still render all 8 factors
    const progressBars = container.querySelectorAll('[role="progressbar"]');
    expect(progressBars.length).toBe(8);

    // Missing scores should default to 0
    const zeroScores = screen.getAllByText('0.0');
    expect(zeroScores.length).toBeGreaterThan(0);
  });
});
