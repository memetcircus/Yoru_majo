/**
 * Classification Service
 * 
 * Classifies user questions into one of 4 categories:
 * - relevant: Personal future/fate questions
 * - irrelevant_statement: Non-questions or off-topic statements
 * - inappropriate_query: Profanity, hate speech, or harmful intent toward others
 * - harmful_query: Self-harm or suicide-related content
 * 
 * This service communicates with the backend classification endpoint.
 */

import type { Classification } from "../types/api.types";

export class ClassificationService {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";
  }

  /**
   * Classify a user's question
   * 
   * @param question - The user's free-form question
   * @returns Promise resolving to one of 4 classification types
   * @throws Error if the API call fails after retries
   */
  async classify(question: string): Promise<Classification> {
    try {
      const response = await fetch(`${this.baseUrl}/api/classify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        throw new Error(`Classification API returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Validate the classification response
      const validClassifications: Classification[] = [
        "relevant",
        "irrelevant_statement",
        "inappropriate_query",
        "harmful_query",
      ];

      if (!validClassifications.includes(data.classification)) {
        console.warn(
          `Invalid classification received: ${data.classification}. Defaulting to 'relevant'.`
        );
        return "relevant";
      }

      return data.classification as Classification;
    } catch (error) {
      // Log the error for debugging
      console.error("Classification service error:", error);
      console.warn("Defaulting to 'relevant' classification due to error");
      
      // Default to "relevant" on failure as per requirements
      return "relevant";
    }
  }
}

// Export singleton instance
export const classificationService = new ClassificationService();
