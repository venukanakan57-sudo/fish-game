import { Router } from 'express';
import { startGame, getRound, submitAnswer, useHint, getGameState } from '../controllers/game.ctrl.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

// Start new game session (can be authenticated player or guest)
router.post('/start', optionalAuth, startGame);

// Retrieve current round puzzle (returns image only; solution is kept secret)
router.get('/round', optionalAuth, getRound);

// Submit answer digit (0-9)
router.post('/answer', optionalAuth, submitAnswer);

// Apply hint power-up
router.post('/hint', optionalAuth, useHint);

// Get current game status
router.get('/:id', optionalAuth, getGameState);

export default router;
