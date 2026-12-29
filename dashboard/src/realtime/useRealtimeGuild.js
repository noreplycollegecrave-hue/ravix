import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from './socketClient.js';
import { SOCKET_EVENTS } from './socketEvents.js';

/**
 * Subscribes to the authorized guild room, invalidates TanStack Query caches on
 * live events, cleans up listeners on guild switch/unmount, and refetches on reconnect.
 */
export function useRealtimeGuild(guildId, enabled = true) {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled || !guildId) return undefined;

    const socket = getSocket();

    const join = () => {
      socket.emit('join:guild', { guildId });
    };

    const onConnect = () => {
      setConnected(true);
      join();
      queryClient.invalidateQueries();
    };

    const onDisconnect = () => setConnected(false);

    const onAnalytics = () => queryClient.invalidateQueries({ queryKey: ['analytics', guildId] });
    const onPolls = () => queryClient.invalidateQueries({ queryKey: ['polls', guildId] });
    const onSuggestions = () => queryClient.invalidateQueries({ queryKey: ['suggestions', guildId] });
    const onEvents = () => queryClient.invalidateQueries({ queryKey: ['events', guildId] });

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on(SOCKET_EVENTS.ANALYTICS_UPDATED, onAnalytics);
    socket.on(SOCKET_EVENTS.POLL_CREATED, onPolls);
    socket.on(SOCKET_EVENTS.POLL_VOTE_UPDATED, onPolls);
    socket.on(SOCKET_EVENTS.SUGGESTION_UPDATED, onSuggestions);
    socket.on(SOCKET_EVENTS.EVENT_CREATED, onEvents);
    socket.on(SOCKET_EVENTS.EVENT_CANCELLED, onEvents);

    if (!socket.connected) {
      socket.connect();
    } else {
      setConnected(true);
      join();
    }

    return () => {
      socket.emit('leave:guild', { guildId });
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off(SOCKET_EVENTS.ANALYTICS_UPDATED, onAnalytics);
      socket.off(SOCKET_EVENTS.POLL_CREATED, onPolls);
      socket.off(SOCKET_EVENTS.POLL_VOTE_UPDATED, onPolls);
      socket.off(SOCKET_EVENTS.SUGGESTION_UPDATED, onSuggestions);
      socket.off(SOCKET_EVENTS.EVENT_CREATED, onEvents);
      socket.off(SOCKET_EVENTS.EVENT_CANCELLED, onEvents);
    };
  }, [guildId, enabled, queryClient]);

  return { connected };
}
