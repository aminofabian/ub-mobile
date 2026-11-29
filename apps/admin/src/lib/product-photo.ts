import {
  generateIdempotencyKey,
  getAccessToken,
  getOrCreateTillDeviceId,
  getTenantHeaders,
  loadActiveStore,
  readApiError,
  refreshAccessToken,
  TILL_DEVICE_HEADER,
  WRITE_TIMEOUT_MS,
  withTimeout,
} from '@kiosk/core';
import { writeFailureWords } from './products-api';

/**
 * A product's photo, from the phone's camera or its library, sent to the server.
 *
 * The phone sends the file to the server and nothing else: the server stores it wherever the platform is set to keep
 * pictures (R2 or Cloudinary) and makes it the product's main photo. The phone holds no storage keys and makes no
 * choice about where a picture lives.
 */

/** The server refuses a picture above 12 MB. A cropped, compressed photo is a fraction of that; this catches the odd giant. */
export const MAX_PHOTO_BYTES = 12 * 1024 * 1024;

export type PickedPhoto = { uri: string; name: string; type: string; bytes: number | null };

export type PhotoPick =
  | { kind: 'picked'; photo: PickedPhoto }
  | { kind: 'cancelled' }
  /** The person said no to the camera or the library. The words say whether to tap again or go to the phone's Settings. */
  | { kind: 'denied'; words: string }
  /** This build of the app was made before photos were added, so the camera part is not in it. */
  | { kind: 'unavailable'; words: string };

type PickerAsset = { uri?: unknown; mimeType?: unknown; fileName?: unknown; fileSize?: unknown };

const EXTENSION: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' };

/** What the picker handed back, as a file the upload can send. Null when it is not a picture with an address. */
export function readPickedAsset(raw: unknown): PickedPhoto | null {
  if (!raw || typeof raw !== 'object') return null;
  const asset = raw as PickerAsset;
  const uri = typeof asset.uri === 'string' ? asset.uri.trim() : '';
  if (!uri) return null;
  const mime = typeof asset.mimeType === 'string' ? asset.mimeType.trim().toLowerCase() : '';
  const type = mime.startsWith('image/') ? mime : 'image/jpeg';
  const extension = EXTENSION[type] ?? 'jpg';
  const bytes = typeof asset.fileSize === 'number' && Number.isFinite(asset.fileSize) && asset.fileSize > 0 ? asset.fileSize : null;
  return { uri, name: `product-photo.${extension}`, type, bytes };
}

/** Why a photo cannot be sent, or null when it can. */
export function photoProblem(photo: PickedPhoto): string | null {
  if (photo.bytes !== null && photo.bytes > MAX_PHOTO_BYTES) return 'That picture is too large to send. Take it again, or choose a smaller one.';
  return null;
}

const PICK_OPTIONS: import('expo-image-picker').ImagePickerOptions = {
  mediaTypes: ['images'],
  // Square, so the list, the till and the website all show the product the same way.
  allowsEditing: true,
  aspect: [1, 1],
  // Enough for a clear product shot, small enough to send over a weak signal.
  quality: 0.7,
  exif: false,
};

/**
 * Opens the camera or the library and returns the picture chosen. The picker is loaded only when it is asked for: an
 * installed copy of the app built before photos existed does not have the camera part in it, and must say so here
 * rather than fail to start.
 */
export async function pickPhoto(source: 'camera' | 'library'): Promise<PhotoPick> {
  let picker: typeof import('expo-image-picker');
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    picker = require('expo-image-picker') as typeof import('expo-image-picker');
  } catch {
    return { kind: 'unavailable', words: 'This version of the app cannot take photos yet. Update the app, then try again.' };
  }
  try {
    // Only the camera needs asking for. The library opens the system's own picker, which hands over just the picture
    // that is chosen, so the app never asks to see the person's whole photo library.
    if (source === 'camera') {
      const permission = await picker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        return {
          kind: 'denied',
          words: permission.canAskAgain
            ? 'The app needs the camera for this. Tap again and allow it.'
            : "The app is not allowed to use the camera. Turn it on for this app in the phone's Settings.",
        };
      }
    }
    const result = source === 'camera' ? await picker.launchCameraAsync(PICK_OPTIONS) : await picker.launchImageLibraryAsync(PICK_OPTIONS);
    if (result.canceled) return { kind: 'cancelled' };
    const photo = readPickedAsset(result.assets?.[0]);
    return photo ? { kind: 'picked', photo } : { kind: 'cancelled' };
  } catch {
    return {
      kind: 'unavailable',
      words: source === 'camera' ? 'The camera could not be opened on this phone. Choose a photo from the library instead.' : 'The photo library could not be opened.',
    };
  }
}

export type PhotoSent = { ok: true } | { ok: false; words: string };

/**
 * Sends a photo as the product's main picture (`POST /api/v1/items/{id}/images/upload`). It is a file, not JSON, so it
 * goes beside the shared client rather than through it, with the same shop, session and till headers, and the same
 * single retry after a session refresh.
 *
 * A send with no answer may still have landed: the product page is read again afterwards either way, so the person
 * sees whether it did before trying again.
 */
export async function uploadProductPhoto(baseURL: string, itemId: string, photo: PickedPhoto): Promise<PhotoSent> {
  const problem = photoProblem(photo);
  if (problem) return { ok: false, words: problem };
  const tenant = await loadActiveStore();
  if (!tenant) return { ok: false, words: 'You were signed out. Sign in again.' };

  const send = async (): Promise<Response> => {
    const headers: Record<string, string> = { 'X-Correlation-Id': generateIdempotencyKey(), ...getTenantHeaders(tenant) };
    const token = await getAccessToken(tenant.businessId);
    if (token) headers.Authorization = `Bearer ${token}`;
    const tillId = await getOrCreateTillDeviceId(tenant.businessId);
    if (tillId) headers[TILL_DEVICE_HEADER] = tillId;
    const form = new FormData();
    // React Native sends a file from its address on the phone; the content type and boundary are set by the platform.
    form.append('file', { uri: photo.uri, name: photo.name, type: photo.type } as unknown as Blob);
    form.append('primary', 'true');
    return withTimeout(fetch(`${baseURL}/api/v1/items/${encodeURIComponent(itemId)}/images/upload`, { method: 'POST', headers, body: form }), WRITE_TIMEOUT_MS);
  };

  try {
    let response = await send();
    if (response.status === 401) {
      const refreshed = await refreshAccessToken(baseURL, tenant);
      if (refreshed.kind === 'ok') response = await send();
    }
    if (response.status === 503) return { ok: false, words: 'Picture storage is not set up for this shop yet. Nothing was sent.' };
    if (response.status === 413) return { ok: false, words: 'That picture is too large to send. Take it again, or choose a smaller one.' };
    if (!response.ok) return { ok: false, words: writeFailureWords(await readApiError(response)) };
    return { ok: true };
  } catch (error) {
    return { ok: false, words: writeFailureWords(error) };
  }
}

/**
 * Sends a picture as the shop's logo (`POST /api/v1/businesses/me/branding/logo`), the same way a product photo goes:
 * a file beside the shared client, with the shop's and the session's headers and one retry after a session refresh.
 * The server decides where the picture is kept, as it does for every other upload.
 */
export async function uploadShopLogo(baseURL: string, photo: PickedPhoto): Promise<PhotoSent> {
  const problem = photoProblem(photo);
  if (problem) return { ok: false, words: problem };
  const tenant = await loadActiveStore();
  if (!tenant) return { ok: false, words: 'You were signed out. Sign in again.' };

  const send = async (): Promise<Response> => {
    const headers: Record<string, string> = { 'X-Correlation-Id': generateIdempotencyKey(), ...getTenantHeaders(tenant) };
    const token = await getAccessToken(tenant.businessId);
    if (token) headers.Authorization = `Bearer ${token}`;
    const form = new FormData();
    form.append('file', { uri: photo.uri, name: photo.name, type: photo.type } as unknown as Blob);
    return withTimeout(fetch(`${baseURL}/api/v1/businesses/me/branding/logo`, { method: 'POST', headers, body: form }), WRITE_TIMEOUT_MS);
  };

  try {
    let response = await send();
    if (response.status === 401) {
      const refreshed = await refreshAccessToken(baseURL, tenant);
      if (refreshed.kind === 'ok') response = await send();
    }
    if (response.status === 503) return { ok: false, words: 'Picture storage is not set up for this shop yet. Nothing was sent.' };
    if (response.status === 413) return { ok: false, words: 'That picture is too large to send. Choose a smaller one.' };
    if (!response.ok) return { ok: false, words: writeFailureWords(await readApiError(response)) };
    return { ok: true };
  } catch (error) {
    return { ok: false, words: writeFailureWords(error) };
  }
}
