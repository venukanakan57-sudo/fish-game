import { http } from './http';

export const gameApi = {
  start: (guestName) => http.post('/game/start', { guestName }),
  getRound: (gameId) => http.get(`/game/round?gameId=${gameId}`),
  submitAnswer: (gameId, digit) => http.post('/game/answer', { gameId, digit }),
  useHint: (gameId) => http.post('/game/hint', { gameId }),
  getGame: (id) => http.get(`/game/${id}`)
};
