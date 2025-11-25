/**
 * Unit tests for uiStore
 * Tests screen transitions and UI state management
 * 
 * Requirements: 1.4, 2.4, 2.6, 4.7, 8.4
 */

import { describe, it, expect, beforeEach } from "vitest";
import { useUiStore } from "./uiStore";

describe("uiStore", () => {
  // Reset store before each test
  beforeEach(() => {
    useUiStore.getState().resetUiState();
  });

  describe("navigateToScreen", () => {
    it("should transition from splash to mirror_round", () => {
      const store = useUiStore.getState();

      expect(store.currentScreen).toBe("splash");

      store.navigateToScreen("mirror_round");

      const state = useUiStore.getState();
      expect(state.currentScreen).toBe("mirror_round");
    });

    it("should transition through all screens", () => {
      const store = useUiStore.getState();

      const screens = [
        "splash",
        "mirror_round",
        "transition",
        "interpretation",
        "final_omen",
      ] as const;

      for (const screen of screens) {
        store.navigateToScreen(screen);
        expect(useUiStore.getState().currentScreen).toBe(screen);
      }
    });

    it("should clear errors on navigation", () => {
      const store = useUiStore.getState();

      store.setError("Some error");
      expect(useUiStore.getState().error).toBe("Some error");

      store.navigateToScreen("mirror_round");

      const state = useUiStore.getState();
      expect(state.error).toBeNull();
    });
  });

  describe("setLoading", () => {
    it("should set loading state to true", () => {
      const store = useUiStore.getState();

      store.setLoading(true);

      const state = useUiStore.getState();
      expect(state.isLoading).toBe(true);
    });

    it("should set loading state to false", () => {
      const store = useUiStore.getState();

      store.setLoading(true);
      store.setLoading(false);

      const state = useUiStore.getState();
      expect(state.isLoading).toBe(false);
    });
  });

  describe("setError", () => {
    it("should set error message", () => {
      const store = useUiStore.getState();

      store.setError("Network error");

      const state = useUiStore.getState();
      expect(state.error).toBe("Network error");
    });

    it("should clear error message", () => {
      const store = useUiStore.getState();

      store.setError("Error");
      store.setError(null);

      const state = useUiStore.getState();
      expect(state.error).toBeNull();
    });

    it("should clear loading state when error is set", () => {
      const store = useUiStore.getState();

      store.setLoading(true);
      store.setError("Error occurred");

      const state = useUiStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe("Error occurred");
    });
  });

  describe("setPhase", () => {
    it("should set phase to fear", () => {
      const store = useUiStore.getState();

      store.setPhase("fear");

      const state = useUiStore.getState();
      expect(state.currentPhase).toBe("fear");
    });

    it("should transition from fear to closer", () => {
      const store = useUiStore.getState();

      store.setPhase("fear");
      store.setPhase("closer");

      const state = useUiStore.getState();
      expect(state.currentPhase).toBe("closer");
    });

    it("should set phase to complete", () => {
      const store = useUiStore.getState();

      store.setPhase("complete");

      const state = useUiStore.getState();
      expect(state.currentPhase).toBe("complete");
    });
  });

  describe("updateCardState", () => {
    it("should update selected and locked cards", () => {
      const store = useUiStore.getState();

      store.updateCardState(["A1", "A2"], ["A3", "A4"]);

      const state = useUiStore.getState();
      expect(state.selectedCards).toEqual(["A1", "A2"]);
      expect(state.lockedCards).toEqual(["A3", "A4"]);
    });

    it("should replace existing card state", () => {
      const store = useUiStore.getState();

      store.updateCardState(["A1"], ["A2"]);
      store.updateCardState(["B1", "B2"], ["B3"]);

      const state = useUiStore.getState();
      expect(state.selectedCards).toEqual(["B1", "B2"]);
      expect(state.lockedCards).toEqual(["B3"]);
    });
  });

  describe("addSelectedCard", () => {
    it("should add card to selected cards", () => {
      const store = useUiStore.getState();

      store.addSelectedCard("A1");

      const state = useUiStore.getState();
      expect(state.selectedCards).toEqual(["A1"]);
    });

    it("should add multiple cards sequentially", () => {
      const store = useUiStore.getState();

      store.addSelectedCard("A1");
      store.addSelectedCard("A2");
      store.addSelectedCard("A3");

      const state = useUiStore.getState();
      expect(state.selectedCards).toEqual(["A1", "A2", "A3"]);
    });
  });

  describe("addLockedCard", () => {
    it("should add card to locked cards", () => {
      const store = useUiStore.getState();

      store.addLockedCard("A1");

      const state = useUiStore.getState();
      expect(state.lockedCards).toEqual(["A1"]);
    });

    it("should add multiple cards sequentially", () => {
      const store = useUiStore.getState();

      store.addLockedCard("A1");
      store.addLockedCard("A2");

      const state = useUiStore.getState();
      expect(state.lockedCards).toEqual(["A1", "A2"]);
    });
  });

  describe("lockAllCards", () => {
    it("should lock all provided cards", () => {
      const store = useUiStore.getState();

      const cardIds = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"];
      store.lockAllCards(cardIds);

      const state = useUiStore.getState();
      expect(state.lockedCards).toEqual(cardIds);
    });

    it("should set phase to complete when locking all cards", () => {
      const store = useUiStore.getState();

      store.setPhase("closer");
      store.lockAllCards(["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"]);

      const state = useUiStore.getState();
      expect(state.currentPhase).toBe("complete");
    });
  });

  describe("resetRoundState", () => {
    it("should reset phase to fear", () => {
      const store = useUiStore.getState();

      store.setPhase("complete");
      store.resetRoundState();

      const state = useUiStore.getState();
      expect(state.currentPhase).toBe("fear");
    });

    it("should clear selected and locked cards", () => {
      const store = useUiStore.getState();

      store.updateCardState(["A1", "A2"], ["A3", "A4"]);
      store.resetRoundState();

      const state = useUiStore.getState();
      expect(state.selectedCards).toEqual([]);
      expect(state.lockedCards).toEqual([]);
    });

    it("should reset all round-related state", () => {
      const store = useUiStore.getState();

      // Set up round state
      store.setPhase("closer");
      store.addSelectedCard("A1");
      store.addSelectedCard("A2");
      store.addLockedCard("A3");

      // Reset
      store.resetRoundState();

      const state = useUiStore.getState();
      expect(state.currentPhase).toBe("fear");
      expect(state.selectedCards).toEqual([]);
      expect(state.lockedCards).toEqual([]);
    });
  });

  describe("unlockFreeChat", () => {
    it("should unlock free chat", () => {
      const store = useUiStore.getState();

      expect(store.isFreeChatUnlocked).toBe(false);

      store.unlockFreeChat();

      const state = useUiStore.getState();
      expect(state.isFreeChatUnlocked).toBe(true);
    });
  });

  describe("resetUiState", () => {
    it("should reset all UI state to initial values", () => {
      const store = useUiStore.getState();

      // Set up various state
      store.navigateToScreen("interpretation");
      store.setLoading(true);
      store.setError("Error");
      store.setPhase("closer");
      store.updateCardState(["A1", "A2"], ["A3", "A4"]);
      store.unlockFreeChat();

      // Reset
      store.resetUiState();

      const state = useUiStore.getState();
      expect(state.currentScreen).toBe("splash");
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.currentPhase).toBe("fear");
      expect(state.selectedCards).toEqual([]);
      expect(state.lockedCards).toEqual([]);
      expect(state.isFreeChatUnlocked).toBe(false);
    });
  });

  describe("complex screen transitions", () => {
    it("should handle complete ritual flow", () => {
      const store = useUiStore.getState();

      // Start at splash
      expect(store.currentScreen).toBe("splash");

      // Navigate to mirror round
      store.navigateToScreen("mirror_round");
      expect(useUiStore.getState().currentScreen).toBe("mirror_round");

      // Navigate to transition
      store.navigateToScreen("transition");
      expect(useUiStore.getState().currentScreen).toBe("transition");

      // Navigate to interpretation
      store.navigateToScreen("interpretation");
      expect(useUiStore.getState().currentScreen).toBe("interpretation");

      // Navigate to final omen
      store.navigateToScreen("final_omen");
      expect(useUiStore.getState().currentScreen).toBe("final_omen");
    });

    it("should handle round state transitions", () => {
      const store = useUiStore.getState();

      // Start in fear phase
      expect(store.currentPhase).toBe("fear");

      // Select fear cards
      store.addSelectedCard("A1");
      store.addSelectedCard("A2");
      expect(useUiStore.getState().selectedCards).toHaveLength(2);

      // Transition to closer phase
      store.setPhase("closer");
      expect(useUiStore.getState().currentPhase).toBe("closer");

      // Select closer cards
      store.addSelectedCard("A3");
      store.addSelectedCard("A4");
      expect(useUiStore.getState().selectedCards).toHaveLength(4);

      // Lock all cards and complete
      store.lockAllCards(["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"]);
      expect(useUiStore.getState().currentPhase).toBe("complete");
      expect(useUiStore.getState().lockedCards).toHaveLength(8);
    });
  });
});
