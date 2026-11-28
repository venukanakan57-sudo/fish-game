import { gameService } from '../services/game.service.js';

export const startGame = async (req, res) => {
  try {
    const userId = req.user ? req.user._id || req.user.id : null;
    const username = req.user ? req.user.username : (req.body.guestName || 'Guest Explorer');

    const game = await gameService.createGame({ userId, username });

    return res.status(201).json({
      success: true,
      message: 'New fish hunting session initialized.',
      game: {
        id: game._id || game.id,
        level: game.level,
        status: game.status,
        currentRound: game.currentRound,
        score: game.score,
        lives: game.lives,
        streak: game.streak
      }
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Failed to start game'
    });
  }
};

export const getRound = async (req, res) => {
  try {
    const { gameId } = req.query;
    if (!gameId) {
      return res.status(400).json({
        success: false,
        error: 'gameId query parameter is required'
      });
    }

    const roundData = await gameService.getActiveRound(gameId);

    return res.status(200).json({
      success: true,
      round: roundData
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Failed to fetch puzzle round'
    });
  }
};

export const submitAnswer = async (req, res) => {
  try {
    const { gameId, digit } = req.body;

    if (!gameId || digit === undefined || digit === null) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both gameId and digit (0-9).'
      });
    }

    const parsedDigit = parseInt(digit, 10);
    if (isNaN(parsedDigit) || parsedDigit < 0 || parsedDigit > 9) {
      return res.status(400).json({
        success: false,
        error: 'Answer digit must be an integer between 0 and 9.'
      });
    }

    const result = await gameService.submitAnswer({
      gameId,
      digit: parsedDigit,
      userId: req.user ? req.user._id || req.user.id : null
    });

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Failed to submit answer'
    });
  }
};

export const useHint = async (req, res) => {
  try {
    const { gameId } = req.body;
    if (!gameId) {
      return res.status(400).json({
        success: false,
        error: 'gameId is required to use a hint.'
      });
    }

    const hintResult = await gameService.useHint(gameId);

    return res.status(200).json({
      success: true,
      message: 'Hint applied: 3 incorrect digits have been eliminated.',
      ...hintResult
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Failed to use hint'
    });
  }
};

export const getGameState = async (req, res) => {
  try {
    const { id } = req.params;
    const game = await gameService.findGameById(id);
    if (!game) {
      return res.status(404).json({
        success: false,
        error: 'Game session not found.'
      });
    }

    return res.status(200).json({
      success: true,
      game: {
        id: game._id || game.id,
        username: game.username,
        level: game.level,
        status: game.status,
        currentRound: game.currentRound,
        score: game.score,
        lives: game.lives,
        streak: game.streak
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message || 'Error fetching game state'
    });
  }
};
