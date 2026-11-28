import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PartnerDatabase from './partnerDatabase';
import { PARTNER_API, API_BASE_URL } from '../constants/api';

const DEVICE_TOKEN_STORAGE_KEY = '@happylokam_partner_push_token';
const DEVICE_ID_STORAGE_KEY = '@happylokam_partner_device_id';

let Notifications: any = null;
try {
  Notifications = require('expo-notifications');
  if (Notifications && typeof Notifications.setNotificationHandler === 'function') {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }
} catch {
  Notifications = null;
}

/**
 * Generates a stable unique installation identifier for partner devices
 * when native FCM/APNS push tokens are unavailable (e.g. emulators or dev builds)
 */
async function getOrCreateInstallationId(): Promise<string> {
  try {
    const existing = await AsyncStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing) return existing;
    const newId = `partner_${Platform.OS}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    await AsyncStorage.setItem(DEVICE_ID_STORAGE_KEY, newId);
    return newId;
  } catch {
    return `inst_partner_${Date.now()}`;
  }
}

/**
 * Register partner device for push notifications (FCM / Expo)
 * and sync token with backend /api/v1/partners/device-token
 */
export async function registerForPushNotifications(): Promise<{
  success: boolean;
  pushToken: string | null;
  error?: string;
}> {
  try {
    let token: string | null = null;

    if (Notifications) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus === 'granted') {
        try {
          const expoPushTokenData = await Notifications.getExpoPushTokenAsync().catch(() => null);
          if (expoPushTokenData && expoPushTokenData.data) {
            token = expoPushTokenData.data;
          }
        } catch (tokenErr) {
          console.log('[Partner Push] Native push token fetch fallback:', tokenErr);
        }
      }
    }

    if (!token) {
      token = await getOrCreateInstallationId();
    }

    await AsyncStorage.setItem(DEVICE_TOKEN_STORAGE_KEY, token);

    // Sync with backend if partner is authenticated
    const session = await PartnerDatabase.getSession();
    if (session && session.token && token) {
      await syncPartnerDeviceTokenWithBackend(token, session.token).catch((e) => {
        console.log('[Partner Push] Token sync pending connection:', e?.message);
      });
    }

    return { success: true, pushToken: token };
  } catch (error: any) {
    console.warn('[Partner Push] registerForPushNotifications error:', error);
    const fallbackId = await getOrCreateInstallationId();
    return { success: false, pushToken: fallbackId, error: error.message };
  }
}

/**
 * Sync push token with backend partner device-token endpoint
 */
export async function syncPartnerDeviceTokenWithBackend(
  pushToken: string,
  authToken?: string
): Promise<boolean> {
  try {
    let token = authToken;
    if (!token) {
      const session = await PartnerDatabase.getSession();
      token = session?.token;
    }
    if (!token) {
      return false;
    }

    // Attempt partner device-token endpoint first, fallback to user device-token endpoint
    const url = `${PARTNER_API}/device-token`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        platform: Platform.OS.toUpperCase(),
        pushToken,
        appVersion: '1.0.55',
      }),
    });

    const json = await res.json().catch(() => ({}));
    return res.ok && json.success === true;
  } catch (err) {
    console.warn('[Partner Push] syncPartnerDeviceTokenWithBackend error:', err);
    return false;
  }
}

/**
 * Retrieve cached push token
 */
export async function getCachedPushToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(DEVICE_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export default {
  registerForPushNotifications,
  syncPartnerDeviceTokenWithBackend,
  getCachedPushToken,
};
