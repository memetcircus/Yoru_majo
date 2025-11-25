/**
 * Unit tests for sessionStore
 * Tests that sessionStore actions update state correctly
 * 
 * Requirements: 8.4
 */

import { describe, it, expect, beforeEach } from "vitest";
import { useSessionStore } from "./sessionStore";
import type { RoundData, AnalysisResult } from "../types/session.types";

describe("sessionStore", () => {
  // Reset store before each test
  beforeEach(() => {
    useSessionStore.getState().clearSession();
  });

  describe("setSession", () => {
    it("should set session data and clear previous state", () => {
      const store = useSessionStore.getState();

      store.setSession("session-123", "normal", 0);

      const state = useSessionStore.getState();
      expect(state.sessionId).toBe("session-123");
      expect(state.mode).toBe("normal");
      expect(state.currentRoundIndex).toBe(0);
      expect(state.rounds).toEqual([]);
      expect(state.vectorScores).toEqual({});
      expect(state.analysis).toBeNull();
      expect(state.omenText).toBeNull();
    });

    it("should handle deep mode", () => {
      const store = useSessionStore.getState();

      store.setSession("session-456", "deep", 2);

      const state = useSessionStore.getState();
      expect(state.sessionId).toBe("session-456");
      expect(state.mode).toBe("deep");
      expect(state.currentRoundIndex).toBe(2);
    });

    it("should clear existing data when setting new session", () => {
      const store = useSessionStore.getState();

      // Set initial session with data
      store.setSession("session-old", "normal", 0);
      store.setVectorScores({ F1: 0.5, F2: 0.3 });
      store.setOmen("old omen");

      // Set new session
      store.setSession("session-new", "deep", 1);

      const state = useSessionStore.getState();
      expect(state.sessionId).toBe("session-new");
      expect(state.vectorScores).toEqual({});
      expect(state.omenText).toBeNull();
    });
  });

  describe("updateRound", () => {
    it("should add new round data", () => {
      const store = useSessionStore.getState();
      store.setSession("session-123", "normal", 0);

      const roundData: RoundData = {
        roundIndex: 0,
        deckId: "A",
        fearSelections: ["A1", "A2"],
        closerSelections: [],
        phase: "fear",
      };

      store.updateRound(roundData);

      const state = useSessionStore.getState();
      expect(state.rounds).toHaveLength(1);
      expect(state.rounds[0]).toEqual(roundData);
    });

    it("should update existing round data", () => {
      const store = useSessionStore.getState();
      store.setSession("session-123", "normal", 0);

      const initialRound: RoundData = {
        roundIndex: 0,
        deckId: "A",
        fearSelections: ["A1"],
        closerSelections: [],
        phase: "fear",
      };

      store.updateRound(initialRound);

      // Update the same round
      const updatedRound: RoundData = {
        ...initialRound,
        fearSelections: ["A1", "A2"],
        phase: "closer",
      };

      store.updateRound(updatedRound);

      const state = useSessionStore.getState();
      expect(state.rounds).toHaveLength(1);
      expect(state.rounds[0]?.fearSelections).toEqual(["A1", "A2"]);
      expect(state.rounds[0]?.phase).toBe("closer");
    });

    it("should handle multiple rounds", () => {
      const store = useSessionStore.getState();
      store.setSession("session-123", "normal", 0);

      const round0: RoundData = {
        roundIndex: 0,
        deckId: "A",
        fearSelections: ["A1", "A2"],
        closerSelections: ["A3", "A4"],
        phase: "complete",
      };

      const round1: RoundData = {
        roundIndex: 1,
        deckId: "B",
        fearSelections: ["B1"],
        closerSelections: [],
        phase: "fear",
      };

      store.updateRound(round0);
      store.updateRound(round1);

      const state = useSessionStore.getState();
      expect(state.rounds).toHaveLength(2);
      expect(state.rounds[0]?.roundIndex).toBe(0);
      expect(state.rounds[1]?.roundIndex).toBe(1);
    });
  });

  describe("setVectorScores", () => {
    it("should set vector scores", () => {
      const store = useSessionStore.getState();

      const scores = {
        F1: 0.75,
        F2: 0.45,
        F3: 0.60,
        F4: 0.30,
        F5: 0.85,
        F6: 0.20,
        F7: 0.55,
        F8: 0.40,
      };

      store.setVectorScores(scores);

      const state = useSessionStore.getState();
      expect(state.vectorScores).toEqual(scores);
    });

    it("should replace existing vector scores", () => {
      const store = useSessionStore.getState();

      store.setVectorScores({ F1: 0.5, F2: 0.3 });
      store.setVectorScores({ F3: 0.7, F4: 0.2 });

      const state = useSessionStore.getState();
      expect(state.vectorScores).toEqual({ F3: 0.7, F4: 0.2 });
    });
  });

  describe("setAnalysis", () => {
    it("should set analysis result", () => {
      const store = useSessionStore.getState();

      const analysis: AnalysisResult = {
        shadow_title: "The Watcher",
        persona_snapshot_title: "Guardian of Boundaries",
        persona_snapshot_text: "You stand at the threshold, observing.",
        reading_paragraphs: [
          "First paragraph of reading.",
          "Second paragraph of reading.",
        ],
        ritual_hint: "Light a candle at midnight.",
        personality_digest: "Analytical, cautious, protective.",
        factorScores: {
          F1: 0.75,
          F2: 0.45,
          F3: 0.60,
          F4: 0.30,
          F5: 0.85,
          F6: 0.20,
          F7: 0.55,
          F8: 0.40,
        },
        derivedFlags: {
          dominantFactors: ["F1", "F5"],
          rejectedFactors: ["F6"],
          contradictions: [],
          compensations: [],
          surfaceVsShadowTension: "moderate",
        },
      };

      store.setAnalysis(analysis);

      const state = useSessionStore.getState();
      expect(state.analysis).toEqual(analysis);
    });

    it("should replace existing analysis", () => {
      const store = useSessionStore.getState();

      const analysis1: AnalysisResult = {
        shadow_title: "First",
        persona_snapshot_title: "First Title",
        persona_snapshot_text: "First text",
        reading_paragraphs: ["First"],
        ritual_hint: "First hint",
        personality_digest: "First digest",
        factorScores: { F1: 0.5 },
        derivedFlags: {
          dominantFactors: [],
          rejectedFactors: [],
          contradictions: [],
          compensations: [],
          surfaceVsShadowTension: "low",
        },
      };

      const analysis2: AnalysisResult = {
        shadow_title: "Second",
        persona_snapshot_title: "Second Title",
        persona_snapshot_text: "Second text",
        reading_paragraphs: ["Second"],
        ritual_hint: "Second hint",
        personality_digest: "Second digest",
        factorScores: { F2: 0.7 },
        derivedFlags: {
          dominantFactors: [],
          rejectedFactors: [],
          contradictions: [],
          compensations: [],
          surfaceVsShadowTension: "high",
        },
      };

      store.setAnalysis(analysis1);
      store.setAnalysis(analysis2);

      const state = useSessionStore.getState();
      expect(state.analysis).toEqual(analysis2);
    });
  });

  describe("setOmen", () => {
    it("should set omen text", () => {
      const store = useSessionStore.getState();

      const omenText = "The mirror shows a path through darkness.";

      store.setOmen(omenText);

      const state = useSessionStore.getState();
      expect(state.omenText).toBe(omenText);
    });

    it("should replace existing omen text", () => {
      const store = useSessionStore.getState();

      store.setOmen("First omen");
      store.setOmen("Second omen");

      const state = useSessionStore.getState();
      expect(state.omenText).toBe("Second omen");
    });
  });

  describe("clearSession", () => {
    it("should reset all state to initial values", () => {
      const store = useSessionStore.getState();

      // Set up some state
      store.setSession("session-123", "normal", 2);
      store.updateRound({
        roundIndex: 0,
        deckId: "A",
        fearSelections: ["A1", "A2"],
        closerSelections: ["A3", "A4"],
        phase: "complete",
      });
      store.setVectorScores({ F1: 0.5, F2: 0.3 });
      store.setOmen("Some omen");

      // Clear session
      store.clearSession();

      const state = useSessionStore.getState();
      expect(state.sessionId).toBeNull();
      expect(state.mode).toBeNull();
      expect(state.currentRoundIndex).toBe(0);
      expect(state.rounds).toEqual([]);
      expect(state.vectorScores).toEqual({});
      expect(state.analysis).toBeNull();
      expect(state.omenText).toBeNull();
    });
  });
});
