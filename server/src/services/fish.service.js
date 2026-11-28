import axios from 'axios';
import { ENV } from '../config/env.js';

/**
 * ============================================================================
 * FISH SERVICE (Adapter & Facade Pattern)
 * ============================================================================
 * ACADEMIC THEME HIGHLIGHTS:
 * 1. Low Coupling & High Cohesion:
 *    - Encapsulates all interactions with Dr. Marc Conrad's Fish API.
 *    - If the third-party schema, format, or endpoint changes, ONLY this adapter
 *      needs modification.
 * 2. Interoperability:
 *    - Bridges our Node.js runtime with an external PHP/Apache web service.
 *    - Handles heterogeneous data formats (JSON & CSV), HTTP timeouts, and error recovery.
 *    - Built-in fallback resilience ensures continuous gameplay even if the external
 *      server experiences network partitions or downtime.
 * 3. Security (Anti-Cheat):
 *    - The solution integer is extracted and retained exclusively on the Node server.
 *    - The browser/client never receives the answer.
 * ============================================================================
 */

// Fallback puzzles for offline/fallback resilience (Interoperability error tolerance)
const FALLBACK_PUZZLES = [
  {
    imageUrl: 'https://www.sanfoh.com/uob/fish/data/ch_53f947_233029_001x009.png',
    solution: 9,
    chest: 1
  },
  {
    imageUrl: 'https://www.sanfoh.com/uob/fish/data/ch_55511d_233055_005x005.png',
    solution: 5,
    chest: 5
  },
  {
    imageUrl: 'https://www.sanfoh.com/uob/fish/data/ch_4a8b06_233011_004x001.png',
    solution: 1,
    chest: 4
  },
  {
    imageUrl: 'https://www.sanfoh.com/uob/fish/data/ch_475c7b_233060_008x000.png',
    solution: 0,
    chest: 8
  }
];

class FishService {
  constructor() {
    this.apiBaseUrl = ENV.FISH_API_BASE_URL;
    this.timeoutMs = 4500;
  }

  /**
   * Fetches a new random game puzzle from the external Fish API in JSON format.
   * @returns {Promise<{ imageUrl: string, solution: number, chest: number, source: string }>}
   */
  async fetchRandomPuzzle(format = 'json') {
    try {
      if (format === 'csv') {
        return await this.fetchPuzzleCsv();
      }

      const response = await axios.get(`${this.apiBaseUrl}?out=json`, {
        timeout: this.timeoutMs,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'FishHunter-DistService/1.0'
        }
      });

      const data = response.data;
      if (!data || !data.question || data.fish === undefined) {
        throw new Error('Invalid payload structure received from Fish API');
      }

      return {
        imageUrl: data.question,
        solution: parseInt(data.fish, 10),
        chest: parseInt(data.chest ?? 0, 10),
        source: 'external_fish_api_json'
      };
    } catch (error) {
      console.warn(`[FishService Warning] External API request failed (${error.message}). Invoking fallback adapter puzzle.`);
      return this.getFallbackPuzzle();
    }
  }

  /**
   * Demonstrates interoperability with CSV output format as supported by the Fish API.
   * Format returned by PHP API: <image_url>,<fish_solution>,<chest>
   */
  async fetchPuzzleCsv() {
    try {
      const response = await axios.get(`${this.apiBaseUrl}?out=csv`, {
        timeout: this.timeoutMs,
        responseType: 'text'
      });

      const parts = response.data.trim().split(',');
      if (parts.length < 2) {
        throw new Error('Malformed CSV payload from Fish API');
      }

      const imageUrl = parts[0];
      const solution = parseInt(parts[1], 10);
      const chest = parts.length > 2 ? parseInt(parts[2], 10) : 0;

      return {
        imageUrl,
        solution,
        chest,
        source: 'external_fish_api_csv'
      };
    } catch (error) {
      console.warn(`[FishService Warning] CSV Fetch failed (${error.message}). Returning fallback.`);
      return this.getFallbackPuzzle();
    }
  }

  /**
   * Returns a deterministic, verified fallback puzzle from local cache.
   * Guarantees high availability and fault isolation.
   */
  getFallbackPuzzle() {
    const randomIndex = Math.floor(Math.random() * FALLBACK_PUZZLES.length);
    const selected = FALLBACK_PUZZLES[randomIndex];
    return {
      imageUrl: selected.imageUrl,
      solution: selected.solution,
      chest: selected.chest,
      source: 'resilient_internal_fallback'
    };
  }

  /**
   * Sanitizes round payload before sending to client.
   * CRITICAL ANTI-CHEAT REQUIREMENT:
   * Solution is never exposed to the client or browser!
   */
  sanitizeForClient(puzzleData, roundMetadata = {}) {
    return {
      imageUrl: puzzleData.imageUrl,
      roundNumber: roundMetadata.roundNumber,
      level: roundMetadata.level,
      timeLimit: roundMetadata.timeLimit,
      expiresAt: roundMetadata.expiresAt
    };
  }
}

export const fishService = new FishService();
