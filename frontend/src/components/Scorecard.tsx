import React, { useState } from 'react';
import { GameMode } from '../types/session.types';
import './Scorecard.css';

export interface ScorecardProps {
  vectorScores: Record<string, number>;
  mode: GameMode;
  dominantFactors?: string[];
  rejectedFactors?: string[];
  lightScores?: Record<string, number>; // Light rounds (A, B, C) contribution
  darkScores?: Record<string, number>;  // Dark rounds (D, E, F) contribution
}

/**
 * Scorecard component for displaying factor scores (F1-F8) as a bar chart.
 * Highlights dominant and rejected factors.
 * 
 * Requirements: 4.3
 */
export const Scorecard: React.FC<ScorecardProps> = ({
  vectorScores,
  mode,
  dominantFactors = [],
  rejectedFactors = [],
  lightScores = {},
  darkScores = {},
}) => {
  // Debug: Check if light/dark scores are being passed
  console.log('[Scorecard] mode:', mode);
  console.log('[Scorecard] lightScores:', lightScores);
  console.log('[Scorecard] darkScores:', darkScores);
  console.log('[Scorecard] vectorScores:', vectorScores);
  // Factor labels based on Szondi test
  const factorLabels: Record<string, string> = {
    V1: 'F1: Hermaphrodite',
    V2: 'F2: Sadist',
    V3: 'F3: Epileptic',
    V4: 'F4: Hysteric',
    V5: 'F5: Catatonic',
    V6: 'F6: Paranoid',
    V7: 'F7: Depressive',
    V8: 'F8: Manic',
  };

  // Get all 8 factors in order
  const factors = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'];

  // Normalize scores to 0-100 range for display
  const normalizeScore = (score: number): number => {
    // Scores typically range from -6 to +6 in Szondi
    // Map to 0-100 for visual display
    return Math.max(0, Math.min(100, ((score + 6) / 12) * 100));
  };

  const [hoveredFactor, setHoveredFactor] = useState<string | null>(null);

  // Extended factor labels with spectrum
  const factorInfo: Record<string, { name: string; spectrum: string; description: string }> = {
    V1: {
      name: 'F1: Hermaphrodite',
      spectrum: 'Aggression ↔ Passivity',
      description: 'Assertiveness and dominance versus submission',
    },
    V2: {
      name: 'F2: Sadist',
      spectrum: 'Passion ↔ Repression',
      description: 'Intensity of desires versus restraint',
    },
    V3: {
      name: 'F3: Epileptic',
      spectrum: 'Intensity ↔ Control',
      description: 'Emotional volatility versus self-control',
    },
    V4: {
      name: 'F4: Hysteric',
      spectrum: 'Possessiveness ↔ Letting Go',
      description: 'Attachment versus acceptance and release',
    },
    V5: {
      name: 'F5: Catatonic',
      spectrum: 'Rigidity ↔ Flexibility',
      description: 'Adherence to structure versus adaptability',
    },
    V6: {
      name: 'F6: Paranoid',
      spectrum: 'Suspicion ↔ Trust',
      description: 'Vigilance and distrust versus openness',
    },
    V7: {
      name: 'F7: Depressive',
      spectrum: 'Guilt ↔ Self-Acceptance',
      description: 'Self-criticism versus self-compassion',
    },
    V8: {
      name: 'F8: Manic',
      spectrum: 'Grandiosity ↔ Pessimism',
      description: 'Expansiveness versus deflation',
    },
  };

  const getScoreInterpretation = (score: number, factor: string): string => {
    const spectrum = factorInfo[factor].spectrum.split(' ↔ ');
    const leftTrait = spectrum[0].trim();
    const rightTrait = spectrum[1].trim();
    
    if (score > 0.3) {
      // Positive score = rejected these faces = lean toward opposite (right trait)
      return `You avoid ${leftTrait.toLowerCase()} — lean toward ${rightTrait.toLowerCase()}`;
    }
    if (score < -0.3) {
      // Negative score = chose these faces = lean toward this trait (left trait)
      return `You embrace ${leftTrait.toLowerCase()} — avoid ${rightTrait.toLowerCase()}`;
    }
    return 'Balanced between both traits';
  };

  return (
    <div className="scorecard" role="region" aria-label="Factor scores">
      <h2 className="scorecard__title">Shadow Profile</h2>
      <div className="scorecard__subtitle">
        {mode === 'deep' ? 'Deep Analysis' : 'Surface Reading'}
      </div>

      <div className="scorecard__chart">
        {factors.map((factor) => {
          const score = vectorScores[factor] || 0;
          const normalizedScore = normalizeScore(score);
          const isDominant = dominantFactors.includes(factor);
          const isRejected = rejectedFactors.includes(factor);

          // For deep mode, show stacked bars (light + dark)
          // lightScores and darkScores already use V notation (V1, V2, etc.)
          const lightScore = lightScores[factor] || 0;
          const darkScore = darkScores[factor] || 0;
          const normalizedLight = normalizeScore(lightScore);
          const normalizedDark = normalizeScore(darkScore);

          const barClass = [
            'scorecard__bar',
            isDominant ? 'scorecard__bar--dominant' : '',
            isRejected ? 'scorecard__bar--rejected' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={factor}
              className="scorecard__row"
              onMouseEnter={() => setHoveredFactor(factor)}
              onMouseLeave={() => setHoveredFactor(null)}
            >
              <div className="scorecard__label-container">
                <div className="scorecard__label">
                  <div className="scorecard__label-main">
                    {factorInfo[factor].name}
                    {isDominant && <span className="scorecard__badge scorecard__badge--dominant">Dominant</span>}
                    {isRejected && <span className="scorecard__badge scorecard__badge--rejected">Rejected</span>}
                  </div>
                  <div className="scorecard__label-spectrum">{factorInfo[factor].spectrum}</div>
                </div>
                {hoveredFactor === factor && (
                  <div className="scorecard__tooltip">
                    <div className="scorecard__tooltip-description">{factorInfo[factor].description}</div>
                    <div className="scorecard__tooltip-score">
                      Score: <strong>{score.toFixed(1)}</strong> — {getScoreInterpretation(score, factor)}
                    </div>
                  </div>
                )}
              </div>
              <div className="scorecard__bar-container">
                {mode === 'deep' && (lightScore !== 0 || darkScore !== 0) ? (
                  // Deep mode: Stacked bars (light + dark)
                  <div className="scorecard__bar-stacked">
                    {/* Light contribution (blue/purple) */}
                    <div
                      className="scorecard__bar scorecard__bar--light"
                      style={{ width: `${normalizedLight}%` }}
                    />
                    {/* Dark contribution (red) */}
                    <div
                      className="scorecard__bar scorecard__bar--dark"
                      style={{ width: `${normalizedDark}%` }}
                    />
                    <span className="scorecard__value">{score.toFixed(1)}</span>
                  </div>
                ) : (
                  // Normal mode or no breakdown: Single bar
                  <div
                    className={barClass}
                    style={{ width: `${normalizedScore}%` }}
                    role="progressbar"
                    aria-valuenow={score}
                    aria-valuemin={-6}
                    aria-valuemax={6}
                    aria-label={`${factorLabels[factor]}: ${score.toFixed(1)}`}
                  >
                    <span className="scorecard__value">{score.toFixed(1)}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {mode === 'deep' && (
        <div className="scorecard__legend">
          <div className="scorecard__legend-item">
            <span className="scorecard__legend-color scorecard__legend-color--light" />
            <span>Light Rounds (A, B, C)</span>
          </div>
          <div className="scorecard__legend-item">
            <span className="scorecard__legend-color scorecard__legend-color--dark" />
            <span>Dark Rounds (D, E, F)</span>
          </div>
        </div>
      )}

    </div>
  );
};
