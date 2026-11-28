import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_SERVER_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

/**
 * ============================================================================
 * REAL-TIME SOCKET.IO HOOK (Theme 2: Event-Driven Architecture)
 * ============================================================================
 * Bridges React UI events with distributed WebSocket events from the server:
 * - Subscribes to 'leaderboard:update' broadcast event
 * - Subscribes to 'player:activity' live ticker events
 * ============================================================================
 */
export const useSocket = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [activities, setActivities] = useState([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_SERVER_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('leaderboard:update', (updatedScores) => {
      if (Array.isArray(updatedScores)) {
        setLeaderboard(updatedScores);
      }
    });

    socket.on('player:activity', (activity) => {
      setActivities((prev) => [activity, ...prev].slice(0, 8));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinGameRoom = (gameId) => {
    if (socketRef.current && gameId) {
      socketRef.current.emit('game:join', gameId);
    }
  };

  return {
    socket: socketRef.current,
    connected,
    leaderboard,
    activities,
    joinGameRoom
  };
};
