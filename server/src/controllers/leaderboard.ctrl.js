import { scoreService } from '../services/score.service.js';

export const getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const topScores = await scoreService.getTopLeaderboard(limit);

    return res.status(200).json({
      success: true,
      count: topScores.length,
      leaderboard: topScores
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to fetch leaderboard'
    });
  }
};

export const getUserHistory = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const history = await scoreService.getUserHistory(userId);

    return res.status(200).json({
      success: true,
      history
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to fetch user game history'
    });
  }
};
