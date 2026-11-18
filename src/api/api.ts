import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = process.env.EXPO_PUBLIC_API_PORT || '5000';

const getBaseUrl = () => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      const proto = window.location.protocol || 'http:';
      return `${proto}//${window.location.hostname}:${API_PORT}/api/v1`;
    }
    return `http://localhost:${API_PORT}/api/v1`;
  }
  if (process.env.EXPO_PUBLIC_API_URL) {
    const raw = process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
    return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
  }
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:${API_PORT}/api/v1`;
  }
  return 'https://api.snapdoor.in/api/v1';
};

export const BASE_URL = getBaseUrl();

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(async (config) => {
  const token = (await AsyncStorage.getItem('nearcart_rider_token')) || (await AsyncStorage.getItem('dabba_token'));
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorizedCallback: (() => void) | null = null;
export const setOnUnauthorized = (cb: (() => void) | null) => {
  onUnauthorizedCallback = cb;
};

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const status = err.response?.status;
    const msg = (err.response?.data?.message || '').toLowerCase();
    if (status === 401 && (msg.includes('token') || msg.includes('user not found') || msg.includes('unauthorized') || msg.includes('blocked'))) {
      await AsyncStorage.multiRemove(['nearcart_rider_token', 'nearcart_rider_profile', 'dabba_token', 'dabba_partner']);
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }
    return Promise.reject(err);
  }
);

/* ==========================================================================
   1. AUTHENTICATION & ONBOARDING
   ========================================================================== */
export const registerPartner = (data: {
  name: string;
  phone: string;
  email?: string;
  vehicle_type?: string;
  vehicleType?: string;
  vehicle_number?: string;
  license_number?: string;
  city?: string;
  zone?: string;
  password?: string;
}) => api.post('/riders/register', {
  name: data.name,
  phone: data.phone,
  email: data.email,
  vehicle_type: data.vehicle_type || data.vehicleType || 'bike',
  vehicle_number: data.vehicle_number,
  license_number: data.license_number,
  city: data.city,
  zone: data.zone,
  password: data.password,
});

export const sendPartnerLoginOtp = (data: { phone?: string; identifier?: string; password?: string }) =>
  api.post('/riders/otp/send', {
    phone: data.phone || data.identifier,
    identifier: data.identifier,
    password: data.password,
  });

export const verifyPartnerLoginOtp = (data: { phone?: string; identifier?: string; otp: string }) =>
  api.post('/riders/otp/verify', {
    phone: data.phone || data.identifier,
    otp: data.otp,
  });

export const firebaseLogin = (idToken: string) =>
  api.post('/auth/firebase-login', { idToken, role: 'RIDER' });

/* ==========================================================================
   2. PROFILE, AVAILABILITY & LIVE LOCATION
   ========================================================================== */
export const getPartnerProfile = () => api.get('/riders/profile');

export const updateProfile = (data: any) => api.patch('/riders/profile', data);

export const toggleOnline = (coords?: { lat?: number; lng?: number; latitude?: number; longitude?: number }) =>
  api.patch('/riders/availability', coords ? {
    latitude: coords.latitude ?? coords.lat,
    longitude: coords.longitude ?? coords.lng,
  } : {});

export const goOnline = () => api.patch('/riders/go-online');

export const goOffline = () => api.patch('/riders/go-offline');

export const updateLocation = (lat: number, lng: number, heading?: number, speed?: number, order_id?: string) =>
  api.patch('/riders/location', {
    latitude: lat,
    longitude: lng,
    heading: heading || 0,
    speed: speed || 0,
    order_id,
  });

export const registerPushToken = (pushToken: string) =>
  api.post('/riders/push-token', { push_token: pushToken, fcm_token: pushToken });

/* ==========================================================================
   3. ORDERS & REAL-TIME DISPATCH
   ========================================================================== */
export const getAvailableOrders = () => api.get('/riders/orders/available');

export const getCurrentOrder = () => api.get('/riders/orders/active');

export const getOrderHistory = (page = 1, limit = 20) =>
  api.get(`/riders/orders/history?page=${page}&limit=${limit}`);

export const acceptOrder = (orderId: string) =>
  api.post(`/riders/orders/${orderId}/accept`);

export const rejectOrder = (orderId: string) =>
  api.post(`/riders/orders/${orderId}/reject`);

export const sendDeliveryOTP = (orderId: string) =>
  api.post('/api/order/send-delivery-otp', { orderId });

export const updateOrderStatus = (orderId: string, status: 'arrived_at_store' | 'picked_up' | string) => {
  const normalizedStatus = status === 'arrived_at_restaurant' ? 'arrived_at_store' : status;
  return api.patch(`/riders/orders/${orderId}/status`, { status: normalizedStatus });
};

export const confirmDeliveryOTP = (orderId: string, code: string) =>
  api.post(`/riders/orders/${orderId}/complete`, { code, otp: code });

/* ==========================================================================
   4. WALLET & EARNINGS
   ========================================================================== */
export const getEarnings = () => api.get('/riders/earnings');

export const getWalletTransactions = (page = 1, limit = 20) =>
  api.get(`/riders/wallet/transactions?page=${page}&limit=${limit}`);

export const requestWithdrawal = (amount: number, description?: string) =>
  api.post('/riders/wallet/withdraw', { amount, description: description || 'Rider Bank Withdrawal' });

/* ==========================================================================
   5. KYC VERIFICATION
   ========================================================================== */
export const getKycStatus = () => api.get('/riders/kyc');

export const uploadKycDocument = (formData: FormData) =>
  api.post('/riders/kyc/document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const submitKycDocuments = (data: {
  kyc_documents?: {
    aadhaar: { number: string; url: string };
    pan: { number: string; url: string };
    driving_license?: { number: string; url: string };
    vehicle_rc?: { number: string; url: string };
  };
  kycDocuments?: any;
  aadhaarNumber?: string;
  aadhaarUrl?: string;
  panNumber?: string;
  panUrl?: string;
  drivingLicenseNumber?: string;
  drivingLicenseUrl?: string;
  vehicle_number?: string;
  license_number?: string;
}) => {
  const kyc_documents = data.kyc_documents || {
    aadhaar: {
      number: data.aadhaarNumber || data.kycDocuments?.aadhaar?.number || '',
      url: data.aadhaarUrl || data.kycDocuments?.aadhaar?.url || '',
    },
    pan: {
      number: data.panNumber || data.kycDocuments?.pan?.number || '',
      url: data.panUrl || data.kycDocuments?.pan?.url || '',
    },
    ...(data.drivingLicenseNumber || data.kycDocuments?.drivingLicense?.number ? {
      driving_license: {
        number: data.drivingLicenseNumber || data.kycDocuments?.drivingLicense?.number || '',
        url: data.drivingLicenseUrl || data.kycDocuments?.drivingLicense?.url || '',
      }
    } : {}),
  };

  return api.post('/riders/kyc/submit', {
    kyc_documents,
    vehicle_number: data.vehicle_number,
    license_number: data.license_number || data.drivingLicenseNumber,
  });
};

export const deleteAccount = () =>
  api.delete('/riders/account', { data: { confirm: 'DELETE' } });

export default api;
