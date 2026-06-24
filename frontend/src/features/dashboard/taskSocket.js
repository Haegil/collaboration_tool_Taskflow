import { Client } from '@stomp/stompjs';
import { WS_BASE_URL } from '../../config/env';
import { refreshAccessToken } from '../../lib/api';
import { tokenStore } from '../../lib/tokenStore';

export function createTaskSocketClient({ onConnect, onDisconnect, onError }) {
  const client = new Client({
    brokerURL: WS_BASE_URL,
    beforeConnect: async () => {
      const token = tokenStore.getAccessToken() ?? (await refreshAccessToken());
      client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
    },
    connectionTimeout: 8000,
    debug: () => {},
    onConnect,
    onDisconnect,
    onStompError: onError,
    onWebSocketClose: onDisconnect,
    reconnectDelay: 5000,
  });

  return client;
}
