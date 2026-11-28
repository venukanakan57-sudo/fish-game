import { http } from './http';

export const leaderboardApi = {
  getTopScores: (limit = 10) => http.get(`/leaderboard?limit=${limit}`),
  getUserHistory: () => http.get('/leaderboard/history')
};
