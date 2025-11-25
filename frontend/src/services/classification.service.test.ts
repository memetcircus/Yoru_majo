/**
 * Property-based tests for Classification Service
 * 
 * **Feature: yorumajo-frontend, Property 20: Question submission triggers classification**
 * **Validates: Requirements 5.3**
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import fc from "fast-check";
import { ClassificationService } from "./classification.service";
import type { Classification } from "../types/api.types";

describe("ClassificationService - Property Tests", () => {
  let service: ClassificationService;
  const mockBaseUrl = "http://test-backend.example.com";

  beforeEach(() => {
    service = new ClassificationService(mockBaseUrl);
    // Clear any previous fetch mocks
    vi.restoreAllMocks();
  });

  /**
   * Property 20: Question submission triggers classification
   * 
   * For any non-empty question string, calling classify() should:
   * 1. Make an API call to the classification endpoint
   * 2. Return one of the 4 valid classification types
   */
  it("Property 20: Question submission triggers classification", async () => {
    const testConfig = { numRuns: 100 };

    await fc.assert(
      fc.asyncProperty(
        // Generate arbitrary non-empty strings as questions
        fc.string({ minLength: 1, maxLength: 500 }),
        async (question) => {
          // Mock fetch to return a valid classification
          const validClassifications: Classification[] = [
            "relevant",
            "irrelevant_statement",
            "inappropriate_query",
            "harmful_query",
          ];
          
          const mockClassification = validClassifications[
            Math.floor(Math.random() * validClassifications.length)
          ];

          global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ classification: mockClassification }),
          } as Response);

          // Call the classify method
          const result = await service.classify(question);

          // Verify fetch was called with correct parameters
          expect(global.fetch).toHaveBeenCalledWith(
            `${mockBaseUrl}/api/classify`,
            expect.objectContaining({
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ question }),
            })
          );

          // Verify result is one of the 4 valid classifications
          expect(validClassifications).toContain(result);
        }
      ),
      testConfig
    );
  });

  /**
   * Property: Classification service handles all valid classification types
   * 
   * For any valid classification returned by the backend,
   * the service should return it unchanged.
   */
  it("handles all valid classification types correctly", async () => {
    const testConfig = { numRuns: 100 };

    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.constantFrom<Classification>(
          "relevant",
          "irrelevant_statement",
          "inappropriate_query",
          "harmful_query"
        ),
        async (question, expectedClassification) => {
          global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ classification: expectedClassification }),
          } as Response);

          const result = await service.classify(question);

          expect(result).toBe(expectedClassification);
        }
      ),
      testConfig
    );
  });

  /**
   * Property: Classification service defaults to "relevant" on error
   * 
   * For any question, if the API call fails (network error, invalid response, etc.),
   * the service should return "relevant" as the default classification.
   */
  it("defaults to 'relevant' on API failure", async () => {
    const testConfig = { numRuns: 100 };

    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 100 }),
        async (question) => {
          // Mock fetch to throw an error
          global.fetch = vi.fn().mockRejectedValue(new Error("Network error"));

          const result = await service.classify(question);

          // Should default to "relevant"
          expect(result).toBe("relevant");
        }
      ),
      testConfig
    );
  });

  /**
   * Property: Classification service defaults to "relevant" on invalid response
   * 
   * For any question, if the backend returns an invalid classification,
   * the service should return "relevant" as the default.
   */
  it("defaults to 'relevant' on invalid classification response", async () => {
    const testConfig = { numRuns: 100 };

    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.string().filter(s => 
          !["relevant", "irrelevant_statement", "inappropriate_query", "harmful_query"].includes(s)
        ),
        async (question, invalidClassification) => {
          global.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ classification: invalidClassification }),
          } as Response);

          const result = await service.classify(question);

          // Should default to "relevant" for invalid classification
          expect(result).toBe("relevant");
        }
      ),
      testConfig
    );
  });

  /**
   * Property: Classification service defaults to "relevant" on HTTP error
   * 
   * For any question, if the backend returns a non-200 status code,
   * the service should return "relevant" as the default.
   */
  it("defaults to 'relevant' on HTTP error status", async () => {
    const testConfig = { numRuns: 100 };

    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.integer({ min: 400, max: 599 }), // HTTP error codes
        async (question, errorStatus) => {
          global.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: errorStatus,
            statusText: "Error",
            json: async () => ({ detail: "Error occurred" }),
          } as Response);

          const result = await service.classify(question);

          // Should default to "relevant"
          expect(result).toBe("relevant");
        }
      ),
      testConfig
    );
  });
});
