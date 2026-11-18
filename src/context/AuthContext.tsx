import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DeliveryPartner } from '../types';
import { connectSocket, disconnectSocket } from '../hooks/socket';
import { registerForPushNotifications } from '../utils/pushNotifications';
import { setOnUnauthorized, getPartnerProfile } from '../api/api';

const normalizeRiderData = (rider: any): DeliveryPartner => {
  if (!rider) return rider;
  return {
    ...rider,
    isOnline: rider.is_online ?? rider.isOnline ?? false,
    isApproved: rider.is_approved ?? rider.isApproved ?? false,
    kycStatus: rider.kyc_status ?? rider.kycStatus ?? 'pending',
    kycRejectReason: rider.kyc_reject_reason ?? rider.kycRejectReason ?? null,
    walletBalance: rider.wallet_balance ?? rider.wallet ?? rider.walletBalance ?? 0,
  };
};

interface AuthContextType {
  partner: DeliveryPartner | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (token: string, partner: DeliveryPartner) => Promise<void>;
  logout: () => Promise<void>;
  updatePartner: (updates: Partial<DeliveryPartner>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [partner, setPartner] = useState<DeliveryPartner | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setOnUnauthorized(() => {
      disconnectSocket();
      setToken(null);
      setPartner(null);
    });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        let t = await AsyncStorage.getItem('nearcart_rider_token');
        let p = await AsyncStorage.getItem('nearcart_rider_profile');

        // Backward compatibility migration from old dabba keys
        if (!t || !p) {
          const oldT = await AsyncStorage.getItem('dabba_token');
          const oldP = await AsyncStorage.getItem('dabba_partner');
          if (oldT && oldP) {
            t = oldT;
            p = oldP;
            await AsyncStorage.setItem('nearcart_rider_token', oldT);
            await AsyncStorage.setItem('nearcart_rider_profile', oldP);
            await AsyncStorage.multiRemove(['dabba_token', 'dabba_partner']);
          }
        }

        if (t && p) {
          const parsed = JSON.parse(p);
          if (parsed?._id) {
            const normalized = normalizeRiderData(parsed);
            setToken(t);
            setPartner(normalized);
            connectSocket(t);
            registerForPushNotifications();

            // Verify token in background
            getPartnerProfile().then((res) => {
              const freshRider = res.data?.rider || res.data?.partner;
              if (freshRider) {
                const normFresh = normalizeRiderData(freshRider);
                setPartner(normFresh);
                AsyncStorage.setItem('nearcart_rider_profile', JSON.stringify(normFresh));
              }
            }).catch(async (profileErr) => {
              if (profileErr.response?.status === 401) {
                await AsyncStorage.multiRemove([
                  'nearcart_rider_token',
                  'nearcart_rider_profile',
                  'dabba_token',
                  'dabba_partner',
                ]);
                disconnectSocket();
                setToken(null);
                setPartner(null);
              }
            });
          }
        }
      } catch (e) {
        console.error('Auth restore error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (newToken: string, newPartner: DeliveryPartner) => {
    const normalized = normalizeRiderData(newPartner);
    await AsyncStorage.setItem('nearcart_rider_token', newToken);
    await AsyncStorage.setItem('nearcart_rider_profile', JSON.stringify(normalized));
    await AsyncStorage.multiRemove(['dabba_token', 'dabba_partner']);
    setToken(newToken);
    setPartner(normalized);
    connectSocket(newToken);
    registerForPushNotifications();
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove([
      'nearcart_rider_token',
      'nearcart_rider_profile',
      'dabba_token',
      'dabba_partner',
    ]);
    disconnectSocket();
    setToken(null);
    setPartner(null);
  }, []);

  const updatePartner = useCallback(async (updates: Partial<DeliveryPartner>) => {
    setPartner((prev) => {
      if (!prev) return prev;
      const updated = normalizeRiderData({ ...prev, ...updates });
      AsyncStorage.setItem('nearcart_rider_profile', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isAuthenticated = !!token && !!partner;

  return (
    <AuthContext.Provider value={{ partner, token, isAuthenticated, loading, login, logout, updatePartner }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
