import { Router } from 'express';
import { getLeaderboard, getUserHistory } from '../controllers/leaderboard.ctrl.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Public top 10 leaderboard
router.get('/', getLeaderboard);

// Personal score history for authenticated virtual identity
router.get('/history', requireAuth, getUserHistory);

export default router;
