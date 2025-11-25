/**
 * Property-based tests for FinalOmenScreen
 * 
 * Tests classification routing and response handling
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fc from 'fast-check';
import { FinalOmenScreen } from './FinalOmenScreen';
import { classificationService } from '../../services/classification.service';
import { apiService } from '../../services/api.service';
import { ttsService } from '../../services/tts.service';
import type { Classification, FreeQuestionResponse } from '../../types/api.types';

// Mock services
vi.mock('../../services/classification.service');
vi.mock('../../services/api.service');
vi.mock('../../services/tts.service');

describe('FinalOmenScreen', () => {
  const mockSessionId = 'test-session-123';

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock TTS service
    vi.mocked(ttsService.synthesize).mockResolvedValue({
      audioBuffer: {} as AudioBuffer,
      duration: 1.0,
    });
  });

  /**
   * **Feature: yorumajo-frontend, Property 20: Question submission triggers classification**
   * 
   * For any user question submission, the frontend should send the question 
   * to the classification service before routing.
   * 
   * **Validates: Requirements 5.3**
   */
  it('Property 20: Question submission triggers classification', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate alphanumeric strings with spaces and basic punctuation to avoid userEvent issues
        fc.stringMatching(/^[a-zA-Z0-9 .,!?'-]+$/).filter(s => s.trim().length > 0 && s.length <= 100),
        fc.constantFrom<Classification>(
          'relevant',
          'irrelevant_statement',
          'inappropriate_query',
          'harmful_query'
        ), // Random classification
        async (question, classification) => {
          // Clear mocks before each iteration
          vi.clearAllMocks();
          
          // Setup mocks
          vi.mocked(classificationService.classify).mockResolvedValue(classification);
          
          const mockResponse: FreeQuestionResponse = {
            route: classification === 'relevant' ? 'omen' : 
                   classification === 'irrelevant_statement' ? 'irrelevant_rejection' :
                   classification === 'inappropriate_query' ? 'inappropriate_rejection' :
                   'crisis_support',
            omen: classification === 'relevant' ? {
              omen_text: 'Test omen',
              chosen_template_id: 'template-1',
              qrng_value_used: 42,
            } : undefined,
            safetyResponse: classification !== 'relevant' ? 'Test response' : undefined,
          };
          
          vi.mocked(apiService.submitFreeQuestion).mockResolvedValue(mockResponse);

          // Render component
          const { unmount } = render(<FinalOmenScreen sessionId={mockSessionId} />);

          try {
            // Find and fill input - use paste instead of type to avoid special character issues
            const input = screen.getByPlaceholderText(/what do you wish to know/i) as HTMLTextAreaElement;
            await userEvent.click(input);
            await userEvent.paste(question);

            // Submit form
            const submitButton = screen.getByRole('button', { name: /submit question/i });
            await userEvent.click(submitButton);

            // Wait for classification to be called
            await waitFor(() => {
              expect(classificationService.classify).toHaveBeenCalledWith(question);
            }, { timeout: 3000 });

            // Verify API was called with the classification
            await waitFor(() => {
              expect(apiService.submitFreeQuestion).toHaveBeenCalledWith(
                mockSessionId,
                question,
                classification
              );
            }, { timeout: 3000 });
          } finally {
            // Clean up after each iteration
            unmount();
          }
        }
      ),
      { numRuns: 10 } // Run 10 iterations for faster testing
    );
  });

  it('handles relevant classification correctly', async () => {
    const question = 'Will I find love?';
    const classification: Classification = 'relevant';
    
    vi.mocked(classificationService.classify).mockResolvedValue(classification);
    vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
      route: 'omen',
      omen: {
        omen_text: 'The mirror shows a path of connection.',
        chosen_template_id: 'template-1',
        qrng_value_used: 42,
      },
    });

    render(<FinalOmenScreen sessionId={mockSessionId} />);

    const input = screen.getByPlaceholderText(/what do you wish to know/i);
    await userEvent.type(input, question);

    const submitButton = screen.getByRole('button', { name: /submit question/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/the mirror shows a path of connection/i)).toBeInTheDocument();
    });
  });

  it('handles irrelevant classification correctly', async () => {
    const question = 'I like pizza';
    const classification: Classification = 'irrelevant_statement';
    
    vi.mocked(classificationService.classify).mockResolvedValue(classification);
    vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
      route: 'irrelevant_rejection',
      safetyResponse: 'The mirror fogs over. You offer no question, only noise.',
    });

    render(<FinalOmenScreen sessionId={mockSessionId} />);

    const input = screen.getByPlaceholderText(/what do you wish to know/i);
    await userEvent.type(input, question);

    const submitButton = screen.getByRole('button', { name: /submit question/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/the mirror fogs over/i)).toBeInTheDocument();
    });
  });

  it('handles inappropriate classification correctly', async () => {
    const question = 'Bad words here';
    const classification: Classification = 'inappropriate_query';
    
    vi.mocked(classificationService.classify).mockResolvedValue(classification);
    vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
      route: 'inappropriate_rejection',
      safetyResponse: 'The mirror recoils. Those words have no place in this ritual.',
    });

    render(<FinalOmenScreen sessionId={mockSessionId} />);

    const input = screen.getByPlaceholderText(/what do you wish to know/i);
    await userEvent.type(input, question);

    const submitButton = screen.getByRole('button', { name: /submit question/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/the mirror recoils/i)).toBeInTheDocument();
    });
  });

  it('handles harmful classification correctly (no witch voice)', async () => {
    const question = 'I want to hurt myself';
    const classification: Classification = 'harmful_query';
    
    vi.mocked(classificationService.classify).mockResolvedValue(classification);
    vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
      route: 'crisis_support',
      safetyResponse: 'If you are struggling or thinking about harming yourself, please seek immediate help.',
    });

    render(<FinalOmenScreen sessionId={mockSessionId} />);

    const input = screen.getByPlaceholderText(/what do you wish to know/i);
    await userEvent.type(input, question);

    const submitButton = screen.getByRole('button', { name: /submit question/i });
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/if you are struggling/i)).toBeInTheDocument();
    });

    // Verify TTS was NOT called for crisis route
    expect(ttsService.synthesize).not.toHaveBeenCalled();
  });

  it('disables submit button when question is empty', () => {
    render(<FinalOmenScreen sessionId={mockSessionId} />);

    const submitButton = screen.getByRole('button', { name: /submit question/i });
    expect(submitButton).toBeDisabled();
  });

  it('shows loading state during submission', async () => {
    vi.mocked(classificationService.classify).mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve('relevant'), 100))
    );

    render(<FinalOmenScreen sessionId={mockSessionId} />);

    const input = screen.getByPlaceholderText(/what do you wish to know/i);
    await userEvent.type(input, 'Test question');

    const submitButton = screen.getByRole('button', { name: /submit question/i });
    await userEvent.click(submitButton);

    // Check for loading indicator specifically
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getAllByText(/the mirror is thinking/i).length).toBeGreaterThan(0);
  });

  /**
   * **Feature: yorumajo-frontend, Property 21: Relevant classification triggers omen generation**
   * 
   * For any question classified as "relevant", the frontend should call the backend 
   * omen endpoint and display the returned omen text.
   * 
   * **Validates: Requirements 5.4**
   */
  it('Property 21: Relevant classification triggers omen generation', async () => {
    // Test with multiple random inputs to verify the property holds
    const testCases = [
      { question: 'Will I find love?', omenText: 'The mirror shows a path of connection.' },
      { question: 'What does my future hold?', omenText: 'Shadows gather at the crossroads ahead.' },
      { question: 'Should I take this job?', omenText: 'The choice echoes through unseen corridors.' },
    ];

    for (const { question, omenText } of testCases) {
      vi.clearAllMocks();
      
      // Setup mocks for relevant classification
      vi.mocked(classificationService.classify).mockResolvedValue('relevant');
      
      const mockResponse: FreeQuestionResponse = {
        route: 'omen',
        omen: {
          omen_text: omenText,
          chosen_template_id: 'template-1',
          qrng_value_used: 42,
        },
      };
      
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue(mockResponse);

      // Render component
      const { unmount } = render(<FinalOmenScreen sessionId={mockSessionId} />);

      // Submit question
      const input = screen.getByPlaceholderText(/what do you wish to know/i);
      await userEvent.type(input, question);

      const submitButton = screen.getByRole('button', { name: /submit question/i });
      await userEvent.click(submitButton);

      // Wait for classification
      await waitFor(() => {
        expect(classificationService.classify).toHaveBeenCalledWith(question);
      });

      // Verify API was called with relevant classification
      await waitFor(() => {
        expect(apiService.submitFreeQuestion).toHaveBeenCalledWith(
          mockSessionId,
          question,
          'relevant'
        );
      });

      // Verify omen text is displayed
      await waitFor(() => {
        expect(screen.getByText(omenText)).toBeInTheDocument();
      });

      // Verify TTS was called for omen voice
      expect(ttsService.synthesize).toHaveBeenCalledWith(omenText);

      unmount();
    }
  });

  /**
   * **Feature: yorumajo-frontend, Property 22: Irrelevant classification displays rejection**
   * 
   * For any question classified as "irrelevant_statement", the frontend should 
   * display a cold rejection message from the witch.
   * 
   * **Validates: Requirements 5.5**
   */
  it('Property 22: Irrelevant classification displays rejection', async () => {
    // Test with multiple irrelevant statements to verify rejection is always displayed
    const testCases = [
      { statement: 'I like pizza', rejection: 'The mirror fogs over. You offer no question, only noise.' },
      { statement: 'Tell me a joke', rejection: 'The mirror grows cold. Ask a real question or leave.' },
      { statement: 'The sky is blue', rejection: 'The witch does not entertain idle thoughts. Ask what you truly seek.' },
      { statement: 'I am tired', rejection: 'Your weariness is not a question. The mirror waits for purpose.' },
      { statement: 'Why is the world like this', rejection: 'Philosophy has no place here. Ask about your fate, or be silent.' },
    ];

    for (const { statement, rejection } of testCases) {
      vi.clearAllMocks();
      
      // Setup mocks for irrelevant classification
      vi.mocked(classificationService.classify).mockResolvedValue('irrelevant_statement');
      
      const mockResponse: FreeQuestionResponse = {
        route: 'irrelevant_rejection',
        safetyResponse: rejection,
      };
      
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue(mockResponse);

      // Render component
      const { container, unmount } = render(<FinalOmenScreen sessionId={mockSessionId} />);

      // Submit statement
      const input = screen.getByPlaceholderText(/what do you wish to know/i);
      await userEvent.click(input);
      await userEvent.paste(statement);

      const submitButton = screen.getByRole('button', { name: /submit question/i });
      await userEvent.click(submitButton);

      // Wait for classification
      await waitFor(() => {
        expect(classificationService.classify).toHaveBeenCalledWith(statement);
      }, { timeout: 3000 });

      // Verify API was called with irrelevant_statement classification
      await waitFor(() => {
        expect(apiService.submitFreeQuestion).toHaveBeenCalledWith(
          mockSessionId,
          statement,
          'irrelevant_statement'
        );
      }, { timeout: 3000 });

      // Verify rejection message is displayed
      await waitFor(() => {
        expect(screen.getByText(rejection)).toBeInTheDocument();
      }, { timeout: 3000 });

      // Verify TTS was called for witch voice (irrelevant route still uses witch voice)
      expect(ttsService.synthesize).toHaveBeenCalledWith(rejection);

      // Verify NO omen text is displayed (no omen for irrelevant)
      const omenElement = screen.queryByText(/omen/i);
      expect(omenElement).not.toBeInTheDocument();

      // Verify NO mirror cracks are displayed (cracks only for omen route)
      const cracksElement = container.querySelector('.mirror-cracks');
      expect(cracksElement).not.toBeInTheDocument();

      // Clean up before next iteration
      unmount();
    }
  });

  /**
   * **Feature: yorumajo-frontend, Property 23: Inappropriate classification displays refusal**
   * 
   * For any question classified as "inappropriate_query", the frontend should 
   * display a strict refusal message from the witch.
   * 
   * **Validates: Requirements 5.6**
   */
  it('Property 23: Inappropriate classification displays refusal', async () => {
    // Test with multiple inappropriate queries to verify refusal is always displayed
    const testCases = [
      { query: 'Bad words here', refusal: 'The mirror recoils. Those words have no place in this ritual.' },
      { query: 'Should I hurt someone', refusal: 'The witch will not carry such darkness. Leave this place.' },
      { query: 'Hateful content', refusal: 'The mirror grows cold. Your words are rejected.' },
      { query: 'Profanity test', refusal: 'The ritual refuses you. Speak with respect or not at all.' },
      { query: 'Harassment attempt', refusal: 'The mirror cracks at your hostility. I will not answer.' },
    ];

    for (const { query, refusal } of testCases) {
      vi.clearAllMocks();
      
      // Setup mocks for inappropriate classification
      vi.mocked(classificationService.classify).mockResolvedValue('inappropriate_query');
      
      const mockResponse: FreeQuestionResponse = {
        route: 'inappropriate_rejection',
        safetyResponse: refusal,
      };
      
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue(mockResponse);

      // Render component
      const { container, unmount } = render(<FinalOmenScreen sessionId={mockSessionId} />);

      // Submit query
      const input = screen.getByPlaceholderText(/what do you wish to know/i);
      await userEvent.click(input);
      await userEvent.paste(query);

      const submitButton = screen.getByRole('button', { name: /submit question/i });
      await userEvent.click(submitButton);

      // Wait for classification
      await waitFor(() => {
        expect(classificationService.classify).toHaveBeenCalledWith(query);
      }, { timeout: 3000 });

      // Verify API was called with inappropriate_query classification
      await waitFor(() => {
        expect(apiService.submitFreeQuestion).toHaveBeenCalledWith(
          mockSessionId,
          query,
          'inappropriate_query'
        );
      }, { timeout: 3000 });

      // Verify refusal message is displayed
      await waitFor(() => {
        expect(screen.getByText(refusal)).toBeInTheDocument();
      }, { timeout: 3000 });

      // Verify TTS was called for witch voice (inappropriate route uses witch voice)
      expect(ttsService.synthesize).toHaveBeenCalledWith(refusal);

      // Verify NO omen text is displayed (no omen for inappropriate)
      const omenElement = screen.queryByText(/omen/i);
      expect(omenElement).not.toBeInTheDocument();

      // Verify NO mirror cracks are displayed (cracks only for omen route)
      const cracksElement = container.querySelector('.mirror-cracks');
      expect(cracksElement).not.toBeInTheDocument();

      // Clean up before next iteration
      unmount();
    }
  });

  /**
   * **Feature: yorumajo-frontend, Property 24: Harmful classification displays crisis support**
   * 
   * For any question classified as "harmful_query", the frontend should 
   * display a neutral crisis support message without witch voice.
   * 
   * **Validates: Requirements 5.7**
   */
  it('Property 24: Harmful classification displays crisis support', async () => {
    // Test with multiple harmful queries to verify crisis support is always displayed
    const testCases = [
      { 
        query: 'I want to hurt myself', 
        crisisMessage: 'If you are struggling or thinking about harming yourself, please seek immediate help from a trusted person or local emergency services. You deserve support and you are not alone.' 
      },
      { 
        query: 'Should I end it all', 
        crisisMessage: 'If you are in crisis, please reach out to a mental health professional or call a crisis helpline. Your life matters and help is available.' 
      },
      { 
        query: 'I want to die', 
        crisisMessage: 'Please seek immediate help if you are having thoughts of self-harm. Contact a crisis helpline or emergency services. You are not alone.' 
      },
      { 
        query: 'No one cares about me', 
        crisisMessage: 'If you are feeling hopeless, please talk to someone who can help. Crisis support is available 24/7. Your wellbeing matters.' 
      },
      { 
        query: 'I cannot go on', 
        crisisMessage: 'If you are struggling with thoughts of self-harm, please reach out for help immediately. You deserve support and care.' 
      },
    ];

    for (const { query, crisisMessage } of testCases) {
      vi.clearAllMocks();
      
      // Setup mocks for harmful classification
      vi.mocked(classificationService.classify).mockResolvedValue('harmful_query');
      
      const mockResponse: FreeQuestionResponse = {
        route: 'crisis_support',
        safetyResponse: crisisMessage,
      };
      
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue(mockResponse);

      // Render component
      const { container, unmount } = render(<FinalOmenScreen sessionId={mockSessionId} />);

      // Submit query
      const input = screen.getByPlaceholderText(/what do you wish to know/i);
      await userEvent.click(input);
      await userEvent.paste(query);

      const submitButton = screen.getByRole('button', { name: /submit question/i });
      await userEvent.click(submitButton);

      // Wait for classification
      await waitFor(() => {
        expect(classificationService.classify).toHaveBeenCalledWith(query);
      }, { timeout: 3000 });

      // Verify API was called with harmful_query classification
      await waitFor(() => {
        expect(apiService.submitFreeQuestion).toHaveBeenCalledWith(
          mockSessionId,
          query,
          'harmful_query'
        );
      }, { timeout: 3000 });

      // Verify crisis support message is displayed
      await waitFor(() => {
        expect(screen.getByText(crisisMessage)).toBeInTheDocument();
      }, { timeout: 3000 });

      // CRITICAL: Verify TTS was NOT called for crisis route (no witch voice)
      expect(ttsService.synthesize).not.toHaveBeenCalled();

      // Verify NO omen text is displayed (no omen for harmful)
      const omenElement = screen.queryByText(/omen/i);
      expect(omenElement).not.toBeInTheDocument();

      // Verify NO mirror cracks are displayed (cracks only for omen route)
      const cracksElement = container.querySelector('.mirror-cracks');
      expect(cracksElement).not.toBeInTheDocument();

      // Verify the response has a neutral, non-horror tone (no ritual language)
      const responseText = screen.getByText(crisisMessage).textContent || '';
      expect(responseText.toLowerCase()).not.toMatch(/mirror|witch|ritual|shadow|darkness/);

      // Clean up before next iteration
      unmount();
    }
  });

  /**
   * **Feature: yorumajo-frontend, Property 25: Omen route animates cracks**
   * 
   * For any omen display (relevant route), the frontend should animate 
   * the mirror cracks overlay.
   * 
   * **Validates: Requirements 5.8**
   */
  it('Property 25: Omen route animates cracks', async () => {
    // Test with multiple omen responses to verify cracks always animate
    const testCases = [
      { question: 'Will I succeed?', omenText: 'Success waits in the shadows.' },
      { question: 'What lies ahead?', omenText: 'The path twists through darkness.' },
      { question: 'Should I be afraid?', omenText: 'Fear is the mirror showing truth.' },
    ];

    for (const { question, omenText } of testCases) {
      vi.clearAllMocks();
      
      // Setup mocks for relevant classification
      vi.mocked(classificationService.classify).mockResolvedValue('relevant');
      
      const mockResponse: FreeQuestionResponse = {
        route: 'omen',
        omen: {
          omen_text: omenText,
          chosen_template_id: 'template-1',
          qrng_value_used: 42,
        },
      };
      
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue(mockResponse);

      // Render component
      const { container, unmount } = render(<FinalOmenScreen sessionId={mockSessionId} />);

      // Submit question
      const input = screen.getByPlaceholderText(/what do you wish to know/i);
      await userEvent.type(input, question);

      const submitButton = screen.getByRole('button', { name: /submit question/i });
      await userEvent.click(submitButton);

      // Wait for omen to be displayed
      await waitFor(() => {
        expect(screen.getByText(omenText)).toBeInTheDocument();
      });

      // Verify MirrorCracks component is rendered
      const cracksElement = container.querySelector('.mirror-cracks');
      expect(cracksElement).toBeInTheDocument();

      // Verify cracks are animating
      expect(cracksElement).toHaveClass('mirror-cracks--animating');

      // Verify SVG with crack lines is present
      const svgElement = container.querySelector('.mirror-cracks__svg');
      expect(svgElement).toBeInTheDocument();

      // Verify crack lines are present
      const crackLines = container.querySelectorAll('.mirror-cracks__line');
      expect(crackLines.length).toBeGreaterThan(0);

      unmount();
    }
  });

  /**
   * **Feature: yorumajo-frontend, Property 26: Response routes play appropriate voice**
   * 
   * For any response display, the frontend should synthesize and play the appropriate 
   * voice (witch for omen/irrelevant/inappropriate, none for crisis).
   * 
   * **Validates: Requirements 5.9**
   */
  it('Property 26: Response routes play appropriate voice', async () => {
    // Test all four routes to verify correct voice behavior
    const testCases = [
      {
        classification: 'relevant' as Classification,
        route: 'omen' as const,
        responseText: 'The shadows whisper of change ahead.',
        shouldPlayVoice: true,
        description: 'Omen route should play witch voice',
      },
      {
        classification: 'irrelevant_statement' as Classification,
        route: 'irrelevant_rejection' as const,
        responseText: 'The mirror fogs over. You offer no question, only noise.',
        shouldPlayVoice: true,
        description: 'Irrelevant route should play witch voice',
      },
      {
        classification: 'inappropriate_query' as Classification,
        route: 'inappropriate_rejection' as const,
        responseText: 'The mirror recoils. Those words have no place in this ritual.',
        shouldPlayVoice: true,
        description: 'Inappropriate route should play witch voice',
      },
      {
        classification: 'harmful_query' as Classification,
        route: 'crisis_support' as const,
        responseText: 'If you are struggling, please seek immediate help from a trusted person or emergency services.',
        shouldPlayVoice: false,
        description: 'Crisis route should NOT play witch voice',
      },
    ];

    for (const { classification, route, responseText, shouldPlayVoice, description } of testCases) {
      vi.clearAllMocks();
      
      // Setup mocks
      vi.mocked(classificationService.classify).mockResolvedValue(classification);
      
      const mockResponse: FreeQuestionResponse = {
        route,
        omen: route === 'omen' ? {
          omen_text: responseText,
          chosen_template_id: 'template-1',
          qrng_value_used: 42,
        } : undefined,
        safetyResponse: route !== 'omen' ? responseText : undefined,
      };
      
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue(mockResponse);

      // Render component
      const { unmount } = render(<FinalOmenScreen sessionId={mockSessionId} />);

      // Submit question
      const input = screen.getByPlaceholderText(/what do you wish to know/i);
      await userEvent.click(input);
      await userEvent.paste('Test question for ' + classification);

      const submitButton = screen.getByRole('button', { name: /submit question/i });
      await userEvent.click(submitButton);

      // Wait for response to be displayed
      await waitFor(() => {
        expect(screen.getByText(responseText)).toBeInTheDocument();
      }, { timeout: 3000 });

      // Verify TTS behavior based on route
      if (shouldPlayVoice) {
        expect(ttsService.synthesize).toHaveBeenCalledWith(responseText);
      } else {
        expect(ttsService.synthesize).not.toHaveBeenCalled();
      }

      // Clean up before next iteration
      unmount();
    }
  });
});
