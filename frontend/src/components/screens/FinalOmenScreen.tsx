import React, { useState } from 'react';
import { apiService } from '../../services/api.service';
import { ttsService } from '../../services/tts.service';
import { useAudioJitter } from '../../hooks/useAudioJitter';
import { BreathingFog } from '../BreathingFog';
import './FinalOmenScreen.css';

export interface FinalOmenScreenProps {
  sessionId: string;
  onComplete: () => void;
}

export const FinalOmenScreen: React.FC<FinalOmenScreenProps> = ({
  sessionId,
  onComplete,
}) => {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Loading = API call + TTS synthesis
  const [attemptNumber, setAttemptNumber] = useState(1);
  
  const [responseText, setResponseText] = useState<string | null>(null);
  const [classification, setClassification] = useState<string | null>(null);
  const [allowRetry, setAllowRetry] = useState(false);
  const [showReturnButton, setShowReturnButton] = useState(false);
  
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hideWitch, setHideWitch] = useState(false); // Hide witch after scream for inappropriate queries
  const [witchFadingOut, setWitchFadingOut] = useState(false); // Fade out witch during scream
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  
  const jitterValues = useAudioJitter({
    audioSource,
    audioContext,
    isActive: isSpeaking,
    intensity: 0.6,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim() || isLoading) return;

    setIsLoading(true); // Start loading (API + TTS)
    setResponseText(null);
    setClassification(null);
    setAllowRetry(false);
    setShowReturnButton(false);

    try {
      // API call
      const response = await apiService.askOmen(sessionId, question, attemptNumber);
      
      setClassification(response.classification);
      setResponseText(response.response_text);
      setAllowRetry(response.allow_retry);
      
      // Handle inappropriate queries with scream SFX ONLY (NO TTS)
      if (response.classification === 'inappropriate_query') {
        // Play scream SFX and hide witch (NO TTS)
        await playScreamOnly();
        
        // No retry: Wait 3s, show return button
        setTimeout(() => setShowReturnButton(true), 3000);
      }
      // Handle irrelevant statements
      else if (response.classification === 'irrelevant_statement') {
        if (response.allow_retry) {
          // First irrelevant: NO TTS, NO dimming, just show retry hint
          setIsLoading(false);
          setQuestion(''); // Clear textbox for retry
          setAttemptNumber(2);
        } else {
          // Second irrelevant: NO TTS, show angry red text
          setIsLoading(false);
          
          // Fade out witch
          setWitchFadingOut(true);
          await new Promise(resolve => setTimeout(resolve, 1500));
          setHideWitch(true);
          
          // Show return button after 3s
          setTimeout(() => setShowReturnButton(true), 3000);
        }
      }
      // Speak response (except harmful, inappropriate, and irrelevant - handled above)
      else if (response.classification !== 'harmful_query') {
        // Speak and wait for completion
        await speakResponse(response.response_text);
        
        // After speaking ends, handle post-speech actions
        if (response.classification === 'relevant') {
          // Relevant: Wait 3s, show return button
          setTimeout(() => setShowReturnButton(true), 3000);
        } else {
          // No retry: Wait 3s, show return button
          setTimeout(() => setShowReturnButton(true), 3000);
        }
      } else {
        // Harmful: Show text immediately, wait 5s, then show return button
        setIsLoading(false);
        setTimeout(() => setShowReturnButton(true), 5000);
      }
      
    } catch (error) {
      console.error('[FinalOmenScreen] Error:', error);
      setResponseText('The mirror remains silent. An error occurred.');
      setShowReturnButton(true);
      setIsLoading(false);
    }
  };

  const playScreamOnly = async () => {
    try {
      // Play random scream SFX
      const screamFiles = [
        '/assets/audio/sfx/sfx_witch_scream.mp3',
        '/assets/audio/sfx/sfx_witch_scream_01.mp3'
      ];
      const randomScream = screamFiles[Math.floor(Math.random() * screamFiles.length)];
      
      const screamAudio = new Audio(randomScream);
      screamAudio.volume = 0.8;
      
      // Start fade-out IMMEDIATELY when scream starts
      setWitchFadingOut(true);
      screamAudio.play();
      
      // Wait for scream to finish
      await new Promise<void>((resolve) => {
        screamAudio.onended = () => {
          setHideWitch(true); // Fully hide witch after fade-out completes
          setIsLoading(false); // Stop loading
          resolve();
        };
      });
      
    } catch (error) {
      console.error('[FinalOmenScreen] Scream error:', error);
      setIsLoading(false);
    }
  };

  const playScreamAndSpeak = async (text: string) => {
    try {
      // Step 1: Synthesize TTS while playing scream
      const ttsPromise = ttsService.synthesize(text, {
        speedMultiplier: 1.0,
      });
      
      // Step 2: Play random scream SFX
      const screamFiles = [
        '/assets/audio/sfx/sfx_witch_scream.mp3',
        '/assets/audio/sfx/sfx_witch_scream_01.mp3'
      ];
      const randomScream = screamFiles[Math.floor(Math.random() * screamFiles.length)];
      
      const screamAudio = new Audio(randomScream);
      screamAudio.volume = 0.8;
      
      // Start fade-out IMMEDIATELY when scream starts
      setWitchFadingOut(true);
      screamAudio.play();
      
      // Wait for scream to finish
      await new Promise<void>((resolve) => {
        screamAudio.onended = () => {
          setHideWitch(true); // Fully hide witch after fade-out completes
          resolve();
        };
      });
      
      // Step 3: Wait for TTS to be ready
      const result = await ttsPromise;
      
      // Step 4: Play TTS (witch is hidden)
      const ctx = new AudioContext();
      const source = ctx.createBufferSource();
      source.buffer = result.audioBuffer;
      source.connect(ctx.destination);
      
      setAudioContext(ctx);
      setAudioSource(source);
      setIsSpeaking(true);
      
      setIsLoading(false);
      source.start(0);
      
      // Wait for TTS to finish
      await new Promise<void>((resolve) => {
        source.onended = () => {
          setIsSpeaking(false);
          setAudioSource(null);
          setAudioContext(null);
          resolve();
        };
      });
      
    } catch (error) {
      console.error('[FinalOmenScreen] Scream/TTS error:', error);
      setIsLoading(false);
      setIsSpeaking(false);
    }
  };

  const speakResponse = async (text: string) => {
    try {
      // Synthesize with ElevenLabs (keep loading visible during synthesis)
      const result = await ttsService.synthesize(text, {
        speedMultiplier: 1.0,
      });
      
      // Create audio context and source (prepare everything)
      const ctx = new AudioContext();
      const source = ctx.createBufferSource();
      source.buffer = result.audioBuffer;
      source.connect(ctx.destination);
      
      setAudioContext(ctx);
      setAudioSource(source);
      setIsSpeaking(true);
      
      // TTS ready and prepared - NOW hide loading and start speaking immediately
      setIsLoading(false);
      source.start(0);
      
      // Wait for audio to finish
      await new Promise<void>((resolve) => {
        source.onended = () => {
          setIsSpeaking(false);
          setAudioSource(null);
          setAudioContext(null);
          resolve();
        };
      });
      
      // TTS finished - wait 2 seconds before showing response
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Start witch fade out
      setWitchFadingOut(true);
      
      // Wait 1.5 seconds for fade out to complete, then hide witch completely
      await new Promise(resolve => setTimeout(resolve, 1500));
      setHideWitch(true);
      
    } catch (error) {
      console.error('[FinalOmenScreen] TTS error - falling back to silent mode:', error);
      
      // TTS failed - proceed without audio
      setIsLoading(false);
      setIsSpeaking(false);
      
      // Simulate the same timing as if TTS played (shorter since no audio)
      // Wait 3 seconds (simulated "reading time")
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Start witch fade out
      setWitchFadingOut(true);
      
      // Wait 1.5 seconds for fade out to complete, then hide witch completely
      await new Promise(resolve => setTimeout(resolve, 1500));
      setHideWitch(true);
    }
  };

  // Dim background when response text is shown on mirror
  const shouldDimBackground = responseText && !isLoading && !isSpeaking && !allowRetry && hideWitch;

  return (
    <div className="final-omen-screen">
      <div className={`final-omen-screen__background ${shouldDimBackground ? 'final-omen-screen__background--dimmed' : ''}`} />
      

      
      {/* Witch - hide after scream for inappropriate queries */}
      {!hideWitch && (
        <div 
          className={`final-omen-screen__witch ${witchFadingOut ? 'final-omen-screen__witch--fading-out' : ''}`}
          style={{
            '--jitter-x': `${jitterValues.x}px`,
            '--jitter-y': `${jitterValues.y}px`,
            '--jitter-opacity': isSpeaking ? jitterValues.opacity : 0.75,
          } as React.CSSProperties}
        />
      )}
      
      {/* Input overlay - show when no response yet OR retry allowed */}
      {(!responseText || allowRetry) && !isSpeaking && (
        <div className="final-omen-screen__input-overlay">
          <form className="final-omen-screen__form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="final-omen-screen__input"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask the mirror about your future..."
              disabled={isLoading}
              maxLength={200}
            />
            
            <button
              type="submit"
              className="final-omen-screen__send"
              disabled={!question.trim() || isLoading}
            >
              {isLoading ? '...' : 'Send'}
            </button>
          </form>
          
          {isLoading && (
            <p className="final-omen-screen__loading-hint">
              She tastes a fragment of your future...
            </p>
          )}
          
          {attemptNumber === 2 && !isLoading && (
            <p className="final-omen-screen__retry-hint">
              Last chance. Dare to ask a real question about your future.
            </p>
          )}
        </div>
      )}
      
      {/* Response display - show ONLY after witch has faded out */}
      {responseText && !isLoading && !isSpeaking && !allowRetry && hideWitch && (
        <div className={`final-omen-screen__response final-omen-screen__response--${classification}`}>
          <p className="final-omen-screen__response-text">{responseText}</p>
          
          {/* Button always rendered but hidden until showReturnButton is true */}
          <button 
            className={`final-omen-screen__return-button ${showReturnButton ? 'final-omen-screen__return-button--visible' : ''}`}
            onClick={onComplete}
            disabled={!showReturnButton}
          >
            Start New Ritual
          </button>
        </div>
      )}
    </div>
  );
};
