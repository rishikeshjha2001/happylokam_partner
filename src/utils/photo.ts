import * as ImagePicker from 'expo-image-picker';
import { API_BASE_URL } from '../constants/api';

export const DEFAULT_FALLBACK_PHOTO = '';

/**
 * Robustly resolves any photo reference (full HTTPS URL, relative /uploads path, local asset, or array)
 * into a valid image URI without using synthetic fallback photos.
 */
export function resolvePhotoUri(img?: any, fallback = DEFAULT_FALLBACK_PHOTO): string {
  if (!img) return fallback;
  if (Array.isArray(img)) {
    return img.length > 0 ? resolvePhotoUri(img[0], fallback) : fallback;
  }
  if (typeof img !== 'string') return fallback;
  const trimmed = img.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `https://happylokam.com${trimmed}`;
  }
  return `https://happylokam.com/${trimmed}`;
}

/**
 * Launches device gallery or camera, compresses image, and uploads it via POST /api/v1/upload.
 * Returns null if the user cancels; throws an Error if permission is denied or upload fails.
 */
export async function pickAndUploadPhoto(
  source: 'gallery' | 'camera',
  token?: string
): Promise<string | null> {
  if (!token) {
    throw new Error('Please sign in to upload photos to happylokam cloud storage.');
  }

  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      throw new Error('Camera permission is required to capture venue or service photos.');
    }
  } else {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      throw new Error('Photo library permission is required to select photos from your device.');
    }
  }

  const pickerResult =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.78,
          base64: true,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.78,
          base64: true,
        });

  if (pickerResult.canceled || !pickerResult.assets || pickerResult.assets.length === 0) {
    return null;
  }

  const asset = pickerResult.assets[0];
  if (!asset.base64) {
    throw new Error('Could not read image data from selected photo. Please try another image.');
  }

  const mime = asset.mimeType && asset.mimeType.startsWith('image/') ? asset.mimeType : 'image/jpeg';
  const dataUri = `data:${mime};base64,${asset.base64}`;

  const res = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ image: dataUri }),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.success) {
    throw new Error(json.error || `Photo upload failed (HTTP ${res.status}). Please retry.`);
  }

  const url = json.url || json.relativePath;
  if (!url) {
    throw new Error('Server did not return an uploaded image URL.');
  }
  return resolvePhotoUri(url);
}
