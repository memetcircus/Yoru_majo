import React, { useEffect, useState, lazy, Suspense } from 'react';
import { useSessionStore } from './stores/sessionStore';
import { useUiStore } from './stores/uiStore';
import { useAudioStore } from './stores/audioStore';
import { attemptSessionRestore, handleSuccessfulRestore } from './utils/session-restore';
import { resourceLoader } from './utils/resource-loader';
import { storageService } from './services/storage.service';
import { apiService } from './services/api.service';
import { audioService } from './services/audio.service';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingIndicator } from './components/LoadingIndicator';
import { VoiceIndicator } from './components/VoiceIndicator';
import { ErrorDisplay } from './components/ErrorDisplay';
import { analyticsService } from './services/analytics.service';
import type { GameMode } from './types/session.types';

// Lazy load screen components for code splitting and better performance
const SplashScreen = lazy(() => import('./components/screens/SplashScreen').then(m => ({ default: m.SplashScreen })));
const MirrorRoundScreen = lazy(() => import('./components/screens/MirrorRoundScreen').then(m => ({ default: m.MirrorRoundScreen })));
const TransitionScreen = lazy(() => import('./components/screens/TransitionScreen').then(m => ({ default: m.TransitionScreen })));
const AnalysisLoadingScreen = lazy(() => import('./components/screens/AnalysisLoadingScreen').then(m => ({ default: m.AnalysisLoadingScreen })));
const InterpretationScreen = lazy(() => import('./components/screens/InterpretationScreen').then(m => ({ default: m.InterpretationScreen })));
const FinalOmenScreen = lazy(() => import('./components/screens/FinalOmenScreen').then(m => ({ default: m.FinalOmenScreen })));

/**
 * Main application component for Yoru Majo - Haunted Mirror Ritual
 * 
 * This is the root component that orchestrates:
 * - Screen routing and navigation
 * - Session restoration on app load
 * - Rendering current screen based on uiStore.currentScreen
 * 
 * Requirements: All screens, 12.2, 12.3, 12.4
 */
const App: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState({ loaded: 0, total: 0, message: '' });

  // Get state from stores
  const currentScreen = useUiStore((state) => state.currentScreen);
  const isLoading = useUiStore((state) => state.isLoading);
  const navigateToScreen = useUiStore((state) => state.navigateToScreen);
  const setError = useUiStore((state) => state.setError);
  const resetRoundState = useUiStore((state) => state.resetRoundState);

  const sessionId = useSessionStore((state) => state.sessionId);
  const mode = useSessionStore((state) => state.mode);
  const currentRoundIndex = useSessionStore((state) => state.currentRoundIndex);
  const rounds = useSessionStore((state) => state.rounds);
  const vectorScores = useSessionStore((state) => state.vectorScores);
  const analysis = useSessionStore((state) => state.analysis);
  const setSession = useSessionStore((state) => state.setSession);
  const updateRound = useSessionStore((state) => state.updateRound);
  const setVectorScores = useSessionStore((state) => state.setVectorScores);
  const setAnalysis = useSessionStore((state) => state.setAnalysis);
  const incrementRoundIndex = useSessionStore((state) => state.incrementRoundIndex);

  /**
   * Initialize app and attempt session restoration
   * Requirement 12.2: Page refresh attempts restoration
   * Requirement 11.3: Preload critical assets and show progress
   */
  useEffect(() => {
    const initializeApp = async () => {
      const startTime = Date.now();
      
      try {
        console.log('[App] Initializing application...');
        analyticsService.trackEvent('session', 'app_init_start');

        // Step 1: Load resources manifest
        setLoadingProgress({ loaded: 0, total: 1, message: 'Loading resources manifest...' });
        await resourceLoader.loadManifest();

        // Step 2: Preload critical assets with progress tracking
        await resourceLoader.preloadCriticalAssets((loaded, total, message) => {
          setLoadingProgress({ loaded, total, message });
        });

        // Step 3: Attempt to restore session from storage
        setLoadingProgress({ loaded: 1, total: 1, message: 'Restoring session...' });
        const restoreResult = await attemptSessionRestore();

        if (restoreResult.success && restoreResult.session) {
          // Successful restoration - update stores and navigate
          console.log('[App] Session restored, updating state...');

          const session = restoreResult.session;

          // Update session store
          setSession(session.sessionId, session.mode, session.currentRoundIndex);
          setVectorScores(session.vectorScores || {});

          // Update rounds
          session.rounds.forEach((round) => updateRound(round));

          // Update analysis if available
          if (session.personaSnapshotTitle) {
            setAnalysis({
              shadow_title: '', // Not stored separately in session response
              persona_snapshot_title: session.personaSnapshotTitle,
              persona_snapshot_text: session.personaSnapshotText || '',
              witch_voice_summary: session.witchVoiceSummary || '',
              reading_paragraphs: session.readingParagraphs || [],
              ritual_hint: session.ritualHint || '',
              personality_digest: session.personalityDigest || '',
              factorScores: session.vectorScores || {},
              derivedFlags: {
                dominantFactors: session.shadowProfile?.dominantFactors || [],
                rejectedFactors: session.shadowProfile?.rejectedFactors || [],
                contradictions: session.shadowProfile?.contradictions || [],
                compensations: session.shadowProfile?.compensations || [],
                surfaceVsShadowTension: session.shadowProfile?.surfaceVsShadowTension || '',
              },
            });
          }

          // Determine which screen to navigate to
          const { screen, roundIndex } = handleSuccessfulRestore(session);
          console.log(`[App] Navigating to ${screen}`, roundIndex !== undefined ? `round ${roundIndex}` : '');

          navigateToScreen(screen);
        } else {
          // No session to restore or restoration failed
          console.log('[App] No session to restore, starting fresh');
          navigateToScreen('splash');
        }
      } catch (error) {
        console.error('[App] Initialization error:', error);
        analyticsService.trackError(
          error instanceof Error ? error : new Error('Initialization failed'),
          undefined,
          { phase: 'app_init' }
        );
        setError('Failed to initialize application');
        navigateToScreen('splash');
      } finally {
        const duration = Date.now() - startTime;
        analyticsService.trackPerformance('app_init_duration', duration);
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, []);

  /**
   * Track screen changes for analytics
   */
  useEffect(() => {
    if (!isInitializing && currentScreen) {
      analyticsService.trackScreenView(currentScreen, {
        sessionId,
        mode,
        roundIndex: currentRoundIndex,
      });
    }
  }, [currentScreen, isInitializing]);

  /**
   * Handle page visibility changes
   * Pause/resume background music when user switches tabs
   */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User switched to another tab - pause background music
        audioService.pauseBackgroundMusic();
        console.log('[App] Tab hidden - background music paused');
      } else {
        // User returned to tab - resume background music
        audioService.resumeBackgroundMusic();
        console.log('[App] Tab visible - background music resumed');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  /**
   * Handle mode selection on splash screen
   * Requirement 1.2, 1.3: Mode selection triggers API call
   * Requirement 11.2: Show loading state during API calls
   */
  const handleModeSelect = async (selectedMode: GameMode) => {
    const setLoading = useUiStore.getState().setLoading;
    const startTime = Date.now();
    
    try {
      console.log(`[App] Starting session with mode: ${selectedMode}`);

      // Show loading state
      setLoading(true);

      // Select and play random background music
      const selectedTrack = useAudioStore.getState().selectRandomBgTrack();
      audioService.playBackgroundMusic(selectedTrack, 0.35, 2000);
      console.log(`[App] Background music started: ${selectedTrack}`);

      // Call API to start session
      const response = await apiService.startSession(selectedMode);

      // Track session start
      analyticsService.trackSessionStart(selectedMode, response.sessionId);
      analyticsService.trackApiCall('/session/start', 'POST', Date.now() - startTime, true);

      // Store session ID in local storage
      storageService.saveSessionId(response.sessionId);

      // Update session store
      setSession(response.sessionId, response.mode, 0);

      // Navigate to first mirror round
      navigateToScreen('mirror_round');
      analyticsService.trackScreenView('mirror_round', { roundIndex: 0, mode: selectedMode });
    } catch (error) {
      console.error('[App] Failed to start session:', error);
      analyticsService.trackError(
        error instanceof Error ? error : new Error('Session start failed'),
        undefined,
        { mode: selectedMode }
      );
      analyticsService.trackApiCall('/session/start', 'POST', Date.now() - startTime, false);
      setError('Failed to start session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle transition complete
   * Navigates to next round or analysis loading screen
   * Requirement 11.2: Show loading state during API calls
   * Steering docs: Show loading screen + play static voice immediately after final round
   */
  const handleTransitionComplete = async () => {
    const totalRounds = mode === 'normal' ? 3 : 6;

    if (currentRoundIndex + 1 < totalRounds) {
      // More rounds remain - increment and go to next round
      incrementRoundIndex();
      resetRoundState();
      navigateToScreen('mirror_round');
    } else {
      // All rounds complete - show analysis loading screen immediately
      // This will play static voice while API call happens in background
      console.log('[App] All rounds complete, showing analysis loading screen...');
      navigateToScreen('analysis_loading');
      
      // Trigger analysis API call in background
      handleAnalysisGeneration();
    }
  };

  /**
   * Handle analysis generation (called from analysis loading screen)
   * Steering docs: API call + TTS synthesis must complete before showing interpretation
   * 
   * Flow:
   * 1. Call Gemini API to generate analysis (witch_voice_summary included)
   * 2. Synthesize witch_voice_summary with ElevenLabs
   * 3. Store both analysis and audio buffer
   * 4. Navigate to interpretation screen (ready to play immediately)
   */
  const handleAnalysisGeneration = async () => {
    const setLoading = useUiStore.getState().setLoading;
    
    // Guard against duplicate calls
    if (isLoading) {
      console.log('[App] Analysis already in progress, skipping duplicate call');
      return;
    }

    try {
      console.log('[App] ===== ANALYSIS GENERATION START =====');
      
      // Show loading state
      setLoading(true);
      
      // Step 1: Call Gemini API to generate analysis
      console.log('[App] Step 1: Calling Gemini API...');
      const response = await apiService.completeTest(sessionId!);
      console.log('[App] Gemini API complete');
      console.log('[App] Witch voice summary:', response.analysisResult.witch_voice_summary);

      // Update session store with analysis
      // Add light/dark scores to analysis result for deep mode
      const analysisWithScores = {
        ...response.analysisResult,
        lightScores: response.lightScores,
        darkScores: response.darkScores,
      };
      setAnalysis(analysisWithScores);
      setVectorScores(response.vectorScores);

      // Step 2: Pre-synthesize witch voice summary with ElevenLabs
      // This ensures audio is ready when interpretation screen loads
      console.log('[App] Step 2: Pre-synthesizing witch voice with ElevenLabs...');
      const { ttsService } = await import('./services/tts.service');
      
      if (ttsService.isConfigured() && response.analysisResult.witch_voice_summary) {
        try {
          await ttsService.synthesize(response.analysisResult.witch_voice_summary, {
            speedMultiplier: 1.35,
          });
          console.log('[App] ElevenLabs synthesis complete and cached');
        } catch (ttsError) {
          console.warn('[App] TTS pre-synthesis failed, will retry on interpretation screen:', ttsError);
        }
      }

      console.log('[App] ===== ANALYSIS GENERATION COMPLETE =====');
      console.log('[App] Navigating to interpretation screen');
      
      // Navigate to interpretation screen
      navigateToScreen('interpretation');
    } catch (error) {
      console.error('[App] Failed to complete test:', error);
      setError('Failed to generate analysis. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle continue to free chat from interpretation screen
   * Requirement 4.7: Unlock free chat after snapshot
   */
  const handleContinueToFreeChat = () => {
    navigateToScreen('final_omen');
  };

  /**
   * Render loading indicator during initialization
   * Requirement 11.3: Show loading progress
   */
  if (isInitializing) {
    const progressPercent = loadingProgress.total > 0 
      ? Math.round((loadingProgress.loaded / loadingProgress.total) * 100)
      : 0;
    
    const message = loadingProgress.message || 'Initializing ritual...';
    const progressText = loadingProgress.total > 0 
      ? ` (${loadingProgress.loaded}/${loadingProgress.total})`
      : '';

    return (
      <div className="app">
        <LoadingIndicator 
          message={`${message}${progressText}`}
          progress={progressPercent}
        />
      </div>
    );
  }

  /**
   * Render current screen based on uiStore.currentScreen
   * Requirements: All screens, 11.2
   * 
   * Performance: Screens are lazy loaded and wrapped in Suspense for code splitting
   * Accessibility: ARIA landmarks, live regions, and skip link for keyboard navigation
   */
  return (
    <ErrorBoundary>
      <div className="app" role="application" aria-label="Yoru Majo - Haunted Mirror Ritual">
        {/* Skip to main content link for keyboard navigation */}
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>

        {/* ARIA live region for screen reader announcements */}
        <div 
          role="status" 
          aria-live="polite" 
          aria-atomic="true"
          className="sr-only"
        >
          {currentScreen === 'splash' && 'Welcome screen. Select your ritual mode.'}
          {currentScreen === 'mirror_round' && `Round ${currentRoundIndex + 1}. Select cards.`}
          {currentScreen === 'transition' && 'Transitioning to next round.'}
          {currentScreen === 'analysis_loading' && 'The mirror is analyzing your shadow...'}
          {currentScreen === 'interpretation' && 'Analysis complete. Review your results.'}
          {currentScreen === 'final_omen' && 'Ask the mirror your question.'}
          {isLoading && 'Loading...'}
        </div>

        <main id="main-content" role="main">
          <Suspense fallback={<LoadingIndicator message="Loading screen..." />}>
            {currentScreen === 'splash' && (
              <SplashScreen onModeSelect={handleModeSelect} />
            )}

            {currentScreen === 'mirror_round' && sessionId && mode && (
              <MirrorRoundScreen
                sessionId={sessionId}
                roundIndex={currentRoundIndex}
              />
            )}

            {currentScreen === 'transition' && (
              <TransitionScreen onComplete={handleTransitionComplete} />
            )}

            {currentScreen === 'analysis_loading' && mode && (
              <AnalysisLoadingScreen mode={mode} />
            )}

            {currentScreen === 'interpretation' && analysis && mode && (
              <InterpretationScreen
                vectorScores={vectorScores}
                analysis={analysis}
                mode={mode}
                onContinueToFreeChat={handleContinueToFreeChat}
              />
            )}

            {currentScreen === 'final_omen' && sessionId && (
              <FinalOmenScreen 
                sessionId={sessionId} 
                onComplete={() => {
                  // Reset session and return to splash
                  console.log('[App] Omen complete, returning to splash');
                  useSessionStore.getState().clearSession();
                  useUiStore.getState().resetUiState();
                  navigateToScreen('splash');
                }}
              />
            )}
          </Suspense>
        </main>

        {/* Show loading overlay when API calls are in progress */}
        {/* Don't show overlay during analysis_loading screen (it has its own UI) */}
        {isLoading && currentScreen !== 'analysis_loading' && (
          <div 
            className="app__loading-overlay" 
            role="alert" 
            aria-busy="true"
            aria-label="Loading"
          >
            <LoadingIndicator state="api_call" />
          </div>
        )}

        {/* Show voice indicator when witch is speaking */}
        <VoiceIndicator />

        {/* Show error display when errors occur */}
        <ErrorDisplay />
      </div>
    </ErrorBoundary>
  );
};

export default App;
