import React from 'react';
import { Scorecard } from '../Scorecard';
import { PersonaSnapshot } from '../PersonaSnapshot';
import { LoadingIndicator } from '../LoadingIndicator';
import { WitchSpeakingScreen } from './WitchSpeakingScreen';
import { useInterpretationAudio } from '../../hooks/useInterpretationAudio';
import type { AnalysisResult } from '../../types/session.types';
import type { GameMode } from '../../types/session.types';
import './InterpretationScreen.css';

/**
 * Configuration: How many sentences from persona_snapshot_text should the witch read?
 * 
 * Adjust this value to control the witch's reading length:
 * - 1 = First sentence only (shortest, fastest)
 * - 2 = First two sentences
 * - 3 = First three sentences
 * - 4 = First four sentences (longer reading)
 * 
 * Default: 1 (reads only the first sentence for quick UX testing)
 */
const WITCH_SENTENCES_TO_READ = 2;

export interface InterpretationScreenProps {
  vectorScores: Record<string, number>;
  analysis: AnalysisResult;
  mode: GameMode;
  onContinueToFreeChat: () => void;
}

/**
 * InterpretationScreen component
 * 
 * Displays the psychological analysis results after all rounds are complete:
 * - Scorecard with factor scores (F1-F8)
 * - Persona snapshot (title + text)
 * - Deeper reading (paragraphs + ritual hint)
 * - "Ask the mirror" button (unlocked after persona snapshot is read)
 * 
 * Audio sequence:
 * 1. Plays interpret intro voice based on mode
 * 2. Synthesizes and plays N sentences from persona_snapshot_text at 1.35× speed
 * 3. Unlocks "Ask the mirror" button after voice finishes
 * 
 * Requirements: 4.2, 4.3, 4.4, 4.5, 4.6, 4.7
 */
export const InterpretationScreen: React.FC<InterpretationScreenProps> = ({
  vectorScores,
  analysis,
  mode,
  onContinueToFreeChat,
}) => {
  const [isFreeChatUnlocked, setIsFreeChatUnlocked] = React.useState(false);
  const [shouldUnblur, setShouldUnblur] = React.useState(false);
  /**
   * Extract N sentences from persona_snapshot_text for witch to read
   * N is controlled by WITCH_SENTENCES_TO_READ constant above
   */
  const extractSentences = (text: string, count: number): string => {
    if (!text) return '';
    
    // Split by sentence endings (. ! ?)
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    
    // Take first N sentences
    const extracted = sentences.slice(0, count).join(' ').trim();
    
    console.log('[InterpretationScreen] Full persona_snapshot_text:', text.length, 'chars');
    console.log('[InterpretationScreen] Extracting', count, 'sentence(s):', extracted.length, 'chars');
    console.log('[InterpretationScreen] Text to read:', extracted);
    
    return extracted;
  };

  const witchVoiceSummary = extractSentences(
    analysis.persona_snapshot_text, 
    WITCH_SENTENCES_TO_READ
  );

  // Detect if this is a session restore (refresh) - don't autoplay voice
  const [isSessionRestore] = React.useState(() => {
    // If we already have analysis data on mount, this is a restore
    return !!analysis.persona_snapshot_text;
  });

  // Use interpretation audio hook to manage voice playback
  const { 
    isPlayingIntro, 
    isPlayingSnapshot,
  } = useInterpretationAudio({
    mode,
    witchVoiceSummary,
    autoPlay: !isSessionRestore, // Don't autoplay on refresh/restore
  });

  const isReading = isPlayingIntro || isPlayingSnapshot;

  // Play random scorecard whisper when scorecard becomes visible
  React.useEffect(() => {
    if (!isPlayingIntro && !isPlayingSnapshot) {
      // Random delay between 1-3 seconds
      const delay = 1000 + Math.random() * 2000; // 1000-3000ms
      
      console.log('[InterpretationScreen] Scorecard visible, scheduling whisper in', Math.round(delay), 'ms');
      
      const timer = setTimeout(() => {
        // Pick random whisper (01-07)
        const whisperIndex = Math.floor(Math.random() * 7) + 1;
        const whisperFile = `/assets/audio/sfx/scorecard_whisper_0${whisperIndex}.mp3`;
        
        console.log('[InterpretationScreen] Playing scorecard whisper:', whisperFile);
        
        const audio = new Audio(whisperFile);
        audio.volume = 0.5; // Medium-low volume for audibility
        audio.play()
          .then(() => {
            console.log('[InterpretationScreen] Whisper started successfully');
          })
          .catch(err => {
            console.error('[InterpretationScreen] Whisper playback error:', err);
          });
      }, delay);
      
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isPlayingIntro, isPlayingSnapshot]);

  // Unlock free chat when witch finishes speaking
  React.useEffect(() => {
    if (!isPlayingIntro && !isPlayingSnapshot) {
      setIsFreeChatUnlocked(true);
      // Delay blur transition to prevent flash
      const timer = setTimeout(() => {
        setShouldUnblur(true);
      }, 150); // 150ms delay for smooth transition
      return () => clearTimeout(timer);
    }
    // No cleanup needed when still playing
    return undefined;
  }, [isPlayingIntro, isPlayingSnapshot]);

  // Extract data from analysis result
  const {
    persona_snapshot_title,
    persona_snapshot_text,
    reading_paragraphs,
    ritual_hint,
    derivedFlags,
  } = analysis;

  const dominantFactors = derivedFlags?.dominantFactors || [];
  const rejectedFactors = derivedFlags?.rejectedFactors || [];

  return (
    <div 
      className={`interpretation-screen ${
        shouldUnblur ? 'interpretation-screen--unblurred' : ''
      }`} 
      role="main"
    >
      {/* Witch speaking overlay - only render when speaking */}
      {(isPlayingIntro || isPlayingSnapshot) && (
        <WitchSpeakingScreen 
          isSpeaking={true}
        />
      )}

      {/* Scorecard content - only render AFTER witch finishes speaking */}
      {!isPlayingIntro && !isPlayingSnapshot && (
        <div className="interpretation-screen__container">
        {/* Header */}
        <header className="interpretation-screen__header">
          <h1 className="interpretation-screen__title">The Mirror Speaks</h1>
          <p className="interpretation-screen__subtitle">
            {mode === 'deep' ? 'Deep Shadow Analysis' : 'Surface Reading'}
          </p>
        </header>

        {/* Scorecard Section */}
        <section className="interpretation-screen__section" aria-label="Factor scores">
          <Scorecard
            vectorScores={vectorScores}
            mode={mode}
            dominantFactors={dominantFactors}
            rejectedFactors={rejectedFactors}
            lightScores={analysis.lightScores}
            darkScores={analysis.darkScores}
          />
        </section>

        {/* Persona Snapshot Section */}
        <section className="interpretation-screen__section" aria-label="Persona snapshot">
          <PersonaSnapshot
            title={persona_snapshot_title}
            text={persona_snapshot_text}
          />
          
          {isReading && (
            <div className="interpretation-screen__reading-indicator">
              <LoadingIndicator message="The witch is speaking..." />
            </div>
          )}
        </section>

        {/* Deeper Reading Section */}
        {reading_paragraphs && reading_paragraphs.length > 0 && (
          <section className="interpretation-screen__section interpretation-screen__reading">
            <h2 className="interpretation-screen__section-title">Deeper Reading</h2>
            <div className="interpretation-screen__reading-content">
              {reading_paragraphs.map((paragraph, index) => (
                <p key={index} className="interpretation-screen__paragraph">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Ritual Hint Section */}
        {ritual_hint && (
          <section className="interpretation-screen__section interpretation-screen__ritual-hint">
            <div className="interpretation-screen__ritual-hint-header">
              <img 
                src="/assets/img/candle_flame.gif" 
                alt="" 
                className="interpretation-screen__candle-flame interpretation-screen__candle-flame--left"
                aria-hidden="true"
              />
              <h2 className="interpretation-screen__section-title">Ritual Hint</h2>
              <img 
                src="/assets/img/candle_flame.gif" 
                alt="" 
                className="interpretation-screen__candle-flame interpretation-screen__candle-flame--right"
                aria-hidden="true"
              />
            </div>
            <p className="interpretation-screen__ritual-hint-text">
              {ritual_hint}
            </p>
          </section>
        )}

        {/* Ask the Mirror Button */}
        <section className="interpretation-screen__section interpretation-screen__action">
          <button
            className={`interpretation-screen__button ${
              isFreeChatUnlocked ? '' : 'interpretation-screen__button--locked'
            }`}
            onClick={onContinueToFreeChat}
            disabled={!isFreeChatUnlocked}
            aria-label={
              isFreeChatUnlocked
                ? 'Ask the mirror a question'
                : 'Locked until the witch finishes speaking'
            }
          >
            {isFreeChatUnlocked ? (
              <span className="interpretation-screen__button-text">Face Your Future</span>
            ) : (
              <>
                <span className="interpretation-screen__button-icon">🔒</span>
                <span className="interpretation-screen__button-text">
                  Listen to the witch...
                </span>
              </>
            )}
          </button>
          
          {!isFreeChatUnlocked && (
            <p className="interpretation-screen__button-hint">
              The mirror will unlock after the witch finishes reading your persona snapshot.
            </p>
          )}
        </section>
        </div>
      )}
    </div>
  );
};
