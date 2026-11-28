import { fishService } from '../src/services/fish.service.js';

describe('FishService Adapter & Interoperability Tests', () => {
  test('should return a valid puzzle object with image and integer solution', async () => {
    const puzzle = await fishService.fetchRandomPuzzle();
    expect(puzzle).toBeDefined();
    expect(typeof puzzle.imageUrl).toBe('string');
    expect(puzzle.imageUrl).toMatch(/^https?:\/\//);
    expect(typeof puzzle.solution).toBe('number');
    expect(puzzle.solution).toBeGreaterThanOrEqual(0);
    expect(puzzle.solution).toBeLessThanOrEqual(9);
  });

  test('should sanitize puzzle for client without exposing solution', () => {
    const rawPuzzle = {
      imageUrl: 'https://example.com/fish.png',
      solution: 7,
      chest: 2
    };
    const sanitized = fishService.sanitizeForClient(rawPuzzle, {
      roundNumber: 1,
      level: 1,
      timeLimit: 30
    });

    expect(sanitized.imageUrl).toBe('https://example.com/fish.png');
    expect(sanitized.solution).toBeUndefined(); // MUST NOT BE EXPOSED
    expect(sanitized.chest).toBeUndefined();
    expect(sanitized.roundNumber).toBe(1);
  });

  test('should provide resilient fallback puzzle when needed', () => {
    const fallback = fishService.getFallbackPuzzle();
    expect(fallback).toBeDefined();
    expect(fallback.imageUrl).toContain('sanfoh.com');
    expect(typeof fallback.solution).toBe('number');
    expect(fallback.source).toBe('resilient_internal_fallback');
  });
});
