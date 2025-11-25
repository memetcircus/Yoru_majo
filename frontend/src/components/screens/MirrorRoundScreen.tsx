import React, { useEffect, useState } from 'react';
import { CardGrid } from '../CardGrid';
import { PhaseIndicator } from '../PhaseIndicator';
import { BreathingFog } from '../BreathingFog';
import { useSessionStore } from '../../stores/sessionStore';
import { useUiStore } from '../../stores/uiStore';
import { apiService } from '../../services/api.service';
import { audioService } from '../../services/audio.service';
import type { RoundPhase } from '../../types/session.types';
import type { VoiceCategory } from '../../types/audio.types';
import './MirrorRoundScreen.css';

// Helper to get random voice clip from a category
const getRandomVoiceClip = (category: VoiceCategory, mode: 'normal' | 'deep'): string | null => {
  // This would ideally come from the loaded resource manifest
  // For now, we'll construct the path based on the pattern
  const basePath = mode === 'normal' 
    ? '/assets/audio/voice/normal'
    : '/assets/audio/voice/deep';
  
  // Map categories to file patterns
  const categoryMap: Record<string, string> = {
    'round_normal': 'ym_round_normal',
    'round_deep': 'ym_deep_intro',
    'fear_normal': 'ym_fear_normal',
    'fear_deep': 'ym_deep_fear',
    'closer_normal': 'ym_closer_normal',
    'closer_deep': 'ym_deep_closer',
  };

  const key = `${category}_${mode}`;
  const filePattern = categoryMap[key];
  
  if (!filePattern) {
    console.warn(`No voice pattern found for ${key}`);
    return null;
  }

  // Randomly select from 1-6 (most categories have 6 variants)
  const variant = Math.floor(Math.random() * 6) + 1;
  const paddedVariant = variant.toString().padStart(2, '0');
  
  return `${basePath}/${filePattern}_${paddedVariant}.mp3`;
};

export interface MirrorRoundScreenProps {
  sessionId: string;
  roundIndex: number;
}

/**
 * MirrorRoundScreen component
 * Displays the card selection interface for a single round
 * 
 * Features:
 * - 4x2 card grid
 * - Phase indicator (FEAR/CLOSER)
 * - Breathing fog overlay
 * - Card hover effects with whispers
 * - Card selection with animations and SFX
 * - Phase transition after 2 fear selections
 * - Round completion after 2 closer selections
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.5
 */
export const MirrorRoundScreen: React.FC<MirrorRoundScreenProps> = ({
  sessionId,
  roundIndex,
}) => {
  const { rounds, mode, updateRound, setVectorScores } = useSessionStore();
  const {
    currentPhase,
    selectedCards,
    lockedCards,
    setPhase,
    addSelectedCard,
    addLockedCard,
    lockAllCards,
    resetRoundState,
    setLoading,
    setError,
    navigateToScreen,
  } = useUiStore();

  const [cardIds, setCardIds] = useState<string[]>([]);
  const [fearSelections, setFearSelections] = useState<string[]>([]);
  const [closerSelections, setCloserSelections] = useState<string[]>([]);
  const [showInstruction, setShowInstruction] = useState(true);

  // Initialize round on mount
  useEffect(() => {
    initializeRound();
  }, [sessionId, roundIndex]);

  // Play round intro voice ONLY on first round
  // Play phase transition voice on all rounds
  useEffect(() => {
    if (currentPhase === 'fear' && fearSelections.length === 0 && roundIndex === 0) {
      // Only play full intro on first round
      playRoundIntroVoice();
    } else if (currentPhase === 'closer' && closerSelections.length === 0) {
      // Play closer phase voice on all rounds
      playPhaseVoice('closer');
    }
  }, [currentPhase, roundIndex]);

  // Auto-hide instruction text after 4 seconds
  useEffect(() => {
    setShowInstruction(true);
    const timer = setTimeout(() => {
      setShowInstruction(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, [currentPhase]);

  /**
   * Initialize the round by fetching round data from backend
   */
  const initializeRound = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if round data already exists
      const existingRound = rounds.find((r) => r.roundIndex === roundIndex);

      if (existingRound) {
        // Restore existing round state
        setCardIds(existingRound.cardIds);
        setFearSelections(existingRound.fearSelections);
        setCloserSelections(existingRound.closerSelections);
        setPhase(existingRound.phase);
      } else {
        // Start new round
        const response = await apiService.startRound(sessionId, roundIndex);

        setCardIds(response.cardIds);
        resetRoundState();

        // Store round data
        updateRound({
          roundIndex,
          deckId: response.deckId,
          cardIds: response.cardIds,
          fearSelections: [],
          closerSelections: [],
          phase: 'fear',
        });
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize round:', error);
      setError('Failed to load round. Please try again.');
      setLoading(false);
    }
  };

  /**
   * Play round intro voice based on mode
   * Requirements: 3.4
   */
  const playRoundIntroVoice = () => {
    if (!mode) return;

    const voiceCategory: VoiceCategory = 'round';
    const clipPath = getRandomVoiceClip(voiceCategory, mode);
    
    if (clipPath) {
      audioService.playVoice(clipPath);
    }
  };

  /**
   * Play phase-specific voice prompt
   * Requirements: 2.7, 3.4
   */
  const playPhaseVoice = (phase: 'fear' | 'closer') => {
    if (!mode) return;

    const voiceCategory: VoiceCategory = phase === 'fear' ? 'fear' : 'closer';
    const clipPath = getRandomVoiceClip(voiceCategory, mode);
    
    if (clipPath) {
      audioService.playVoice(clipPath);
    }
  };

  /**
   * Handle card hover - play whisper sound
   * Requirements: 2.2
   */
  const handleCardHover = (cardId: string) => {
    // Don't play whispers for locked cards
    if (lockedCards.includes(cardId)) {
      return;
    }

    // Play random whisper with cooldown (randomly select from 1-3)
    const whisperVariant = Math.floor(Math.random() * 3) + 1;
    const whisperId = `ritual_whisper_hit${whisperVariant}`;
    audioService.playWhisper(whisperId);
  };

  /**
   * Handle card selection
   * Requirements: 2.3, 2.5, 2.6
   */
  const handleCardClick = async (cardId: string) => {
    // Prevent selection of locked cards
    if (lockedCards.includes(cardId)) {
      return;
    }

    // Prevent selection if already selected
    if (selectedCards.includes(cardId)) {
      return;
    }

    try {
      if (currentPhase === 'fear') {
        await handleFearSelection(cardId);
      } else if (currentPhase === 'closer') {
        await handleCloserSelection(cardId);
      }
    } catch (error) {
      console.error('Card selection failed:', error);
      setError('Failed to select card. Please try again.');
    }
  };

  /**
   * Handle fear card selection
   * Requirements: 2.3, 2.4
   */
  const handleFearSelection = async (cardId: string) => {
    // Call API to record selection
    await apiService.selectFearCard(sessionId, roundIndex, cardId);

    // Update local state
    const newFearSelections = [...fearSelections, cardId];
    setFearSelections(newFearSelections);
    addSelectedCard(cardId);
    addLockedCard(cardId);

    // Play selection SFX and effects (flash_center for fear)
    audioService.playSfx('card_flash_center');

    // Check if we have 2 fear selections
    if (newFearSelections.length === 2) {
      // Transition to closer phase
      setPhase('closer');

      // Update round data
      updateRound({
        roundIndex,
        deckId: rounds.find((r) => r.roundIndex === roundIndex)?.deckId || '',
        cardIds,
        fearSelections: newFearSelections,
        closerSelections,
        phase: 'closer',
      });

      // Play phase transition voice
      playPhaseVoice('closer');
    } else {
      // Update round data
      updateRound({
        roundIndex,
        deckId: rounds.find((r) => r.roundIndex === roundIndex)?.deckId || '',
        cardIds,
        fearSelections: newFearSelections,
        closerSelections,
        phase: 'fear',
      });
    }
  };

  /**
   * Handle closer card selection
   * Requirements: 2.5, 2.6
   */
  const handleCloserSelection = async (cardId: string) => {
    // Call API to record selection
    await apiService.selectCloserCard(sessionId, roundIndex, cardId);

    // Update local state
    const newCloserSelections = [...closerSelections, cardId];
    setCloserSelections(newCloserSelections);
    addSelectedCard(cardId);
    addLockedCard(cardId);

    // Play selection SFX and effects (flash_ring for closer)
    audioService.playSfx('card_flash_ring');

    // Check if we have 2 closer selections
    if (newCloserSelections.length === 2) {
      // Lock all cards
      lockAllCards(cardIds);

      // Update round data
      updateRound({
        roundIndex,
        deckId: rounds.find((r) => r.roundIndex === roundIndex)?.deckId || '',
        cardIds,
        fearSelections,
        closerSelections: newCloserSelections,
        phase: 'complete',
      });

      // Complete the round
      await completeRound();
    } else {
      // Update round data
      updateRound({
        roundIndex,
        deckId: rounds.find((r) => r.roundIndex === roundIndex)?.deckId || '',
        cardIds,
        fearSelections,
        closerSelections: newCloserSelections,
        phase: 'closer',
      });
    }
  };

  /**
   * Complete the round and navigate to transition
   * Requirements: 2.6, 3.1
   */
  const completeRound = async () => {
    try {
      // Call API to complete round
      const response = await apiService.completeRound(sessionId, roundIndex);

      // Update vector scores
      setVectorScores(response.vectorScores);

      // Check if this is the final round
      const totalRounds = mode === 'normal' ? 3 : 6;
      const isFinalRound = roundIndex >= totalRounds - 1;

      if (isFinalRound) {
        // Navigate to interpretation screen (via transition)
        navigateToScreen('transition');
      } else {
        // Navigate to transition for next round
        navigateToScreen('transition');
      }
    } catch (error) {
      console.error('Failed to complete round:', error);
      setError('Failed to complete round. Please try again.');
    }
  };

  return (
    <div className="mirror-round-screen">
      {/* Phase indicator */}
      <PhaseIndicator phase={currentPhase} />

      {/* Instruction text - auto-hide after 4 seconds */}
      <div className={`mirror-round-screen__instruction ${
        showInstruction ? 'mirror-round-screen__instruction--visible' : 'mirror-round-screen__instruction--hidden'
      }`}>
        {currentPhase === 'fear' ? (
          <>
            <span className="mirror-round-screen__instruction-main">
              Choose two faces you fear most
            </span>
            <span className="mirror-round-screen__instruction-sub">
              {fearSelections.length}/2 selected
            </span>
          </>
        ) : (
          <>
            <span className="mirror-round-screen__instruction-main">
              Choose two faces you feel closer to
            </span>
            <span className="mirror-round-screen__instruction-sub">
              {closerSelections.length}/2 selected
            </span>
          </>
        )}
      </div>

      {/* Card grid */}
      <div className="mirror-round-screen__grid-container">
        <CardGrid
          cardIds={cardIds}
          selectedCards={selectedCards}
          lockedCards={lockedCards}
          phase={currentPhase}
          onCardHover={handleCardHover}
          onCardClick={handleCardClick}
        />
      </div>

      {/* Breathing fog overlay */}
      <BreathingFog intensity={0.25} cycleSeconds={8} />
    </div>
  );
};
