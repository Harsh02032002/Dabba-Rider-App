import { io, Socket } from 'socket.io-client';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = process.env.EXPO_PUBLIC_API_PORT || '5000';

const getSocketConfig = () => {
  if (Platform.OS === 'web') {
    const proto = window.location?.protocol || 'http:';
    const host = window.location?.hostname || 'localhost';
    return {
      url: `${proto}//${host}:${API_PORT}`,
      path: '/socket.io',
    };
  }
  if (process.env.EXPO_PUBLIC_API_URL) {
    const raw = process.env.EXPO_PUBLIC_API_URL.replace(/\/api\/v1\/?$/, '').replace(/\/api\/?$/, '');
    return { url: raw, path: '/socket.io' };
  }
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return { url: `http://${ip}:${API_PORT}`, path: '/socket.io' };
  }
  return { url: 'https://api.snapdoor.in', path: '/socket.io' };
};

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  if (socket?.connected) return socket;

  const config = getSocketConfig();
  console.log(`[NearCart Socket] Connecting to ${config.url}`);

  socket = io(config.url, {
    path: config.path,
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 20,
    reconnectionDelay: 2000,
  });

  socket.on('connect', () => {
    console.log('[NearCart Socket] Connected, socket ID:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('[NearCart Socket] Disconnected:', reason);
  });

  socket.on('connect_error', (err) => {
    console.error('[NearCart Socket] Connection error:', err.message);
  });

  // Notifications fallback
  socket.on('notification', (notif: any) => {
    console.log('[NearCart Socket] notification received:', notif);
    if (notif?.title && notif?.message) {
      try {
        const { showLocalPushNotification } = require('../utils/pushNotifications');
        showLocalPushNotification(notif.title, notif.message, {
          orderId: notif.orderId,
          type: notif.type,
          ...(notif.data || {}),
        });
      } catch (e) {
        console.warn('Failed to display local notification:', e);
      }
    }
  });

  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const emitPartnerOnline = () => {
  socket?.emit('rider:online');
  socket?.emit('partnerOnline');
};

export const emitPartnerOffline = () => {
  socket?.emit('rider:offline');
  socket?.emit('partnerOffline');
};

export const emitLocationUpdate = (
  lat: number,
  lng: number,
  orderId?: string,
  heading?: number | null,
  speed?: number | null,
) => {
  const payload = {
    latitude: lat,
    longitude: lng,
    heading: heading || 0,
    speed: speed || 0,
    order_id: orderId,
  };
  socket?.emit('rider:location:update', payload);
  socket?.emit('partner:location_update', payload);
  socket?.emit('locationUpdate', { lat, lng, orderId, heading, speed });
};

export const emitAcceptOrder = (orderId: string) => {
  socket?.emit('rider:order:accept', { order_id: orderId, orderId });
  socket?.emit('acceptOrder', { orderId });
};

export const emitRejectOrder = (orderId: string) => {
  socket?.emit('rider:order:reject', { order_id: orderId, orderId });
  socket?.emit('rejectOrder', { orderId });
};

export const emitOrderStatusUpdate = (orderId: string, status: string) => {
  const normalizedStatus = status === 'arrived_at_restaurant' ? 'arrived_at_store' : status;
  socket?.emit('rider:order:status', { order_id: orderId, orderId, status: normalizedStatus });
  socket?.emit('orderStatusUpdate', { orderId, status: normalizedStatus });
};
