// Device Binding & 2-Device Limit Manager for GardiaLab Ebooks (Supabase + Offline Fallback)
import type { UserDevice } from "./ebook-data";
import {
  getUserDevicesFromSupabase,
  upsertUserDeviceToSupabase,
  deleteUserDeviceFromSupabase,
} from "./supabase";

const DEVICE_ID_KEY = "gardialab_current_device_id_v1";
const USER_DEVICES_STORE_KEY = "gardialab_registered_user_devices_v1";
export const MAX_ALLOWED_DEVICES = 2;

/**
 * Returns a stable unique ID for the current browser/device.
 */
export function getCurrentDeviceId(): string {
  if (typeof window === "undefined") return "dev-ssr";
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = "dev-" + Math.random().toString(36).substring(2, 10) + "-" + Date.now().toString(36);
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return "dev-fallback-" + Date.now();
  }
}

/**
 * Detects whether the current hardware is mobile, tablet, or desktop.
 */
export function getCurrentDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof navigator === "undefined" || typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua)) return "tablet";
  if (/iPhone|iPod|Android.*Mobile|Mobile/i.test(ua)) return "mobile";
  return "desktop";
}

/**
 * Derives a human-readable device & browser label from navigator.userAgent.
 */
export function getFriendlyDeviceName(): string {
  if (typeof navigator === "undefined" || typeof window === "undefined") return "Web Browser";

  const ua = navigator.userAgent;
  let browser = "Browser";
  let os = "Desktop";

  // Detect OS
  if (/Windows/i.test(ua)) os = "Windows PC";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "Mac";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "Apple iOS Device";
  else if (/Android/i.test(ua)) os = "Android Mobile";
  else if (/Linux/i.test(ua)) os = "Linux Device";

  // Detect Browser
  if (/Edg/i.test(ua)) browser = "Microsoft Edge";
  else if (/Chrome/i.test(ua)) browser = "Google Chrome";
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = "Apple Safari";
  else if (/Firefox/i.test(ua)) browser = "Mozilla Firefox";

  return `${browser} on ${os}`;
}

/**
 * Retrieves all registered devices across all users from local store.
 */
function getAllRegisteredDevices(): UserDevice[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USER_DEVICES_STORE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Saves all registered devices to local store.
 */
function saveAllRegisteredDevices(devices: UserDevice[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(USER_DEVICES_STORE_KEY, JSON.stringify(devices));
  } catch {
    // Ignore storage quota
  }
}

/**
 * Replaces the cached devices for a specific user (or all users if userId omitted).
 */
function cacheUserDevices(devices: UserDevice[], userId?: string): void {
  if (typeof window === "undefined") return;
  if (!userId) {
    saveAllRegisteredDevices(devices);
  } else {
    const others = getAllRegisteredDevices().filter((d) => d.userId !== userId);
    saveAllRegisteredDevices([...others, ...devices]);
  }
}

/**
 * Gets all active devices for a specific user ID from local cache.
 */
export function getUserDevices(userId: string): UserDevice[] {
  const all = getAllRegisteredDevices();
  return all.filter((d) => d.userId === userId);
}

export const getRegisteredDevices = getUserDevices;

/**
 * Fetches live registered devices from Supabase (for a specific user or all users in Admin).
 */
export async function syncUserDevicesWithSupabase(userId?: string): Promise<UserDevice[]> {
  try {
    const remote = await getUserDevicesFromSupabase(userId);
    cacheUserDevices(remote, userId);
    return remote;
  } catch {
    return userId ? getUserDevices(userId) : getAllRegisteredDevices();
  }
}

export interface DeviceCheckResult {
  allowed: boolean;
  isRegistered: boolean;
  currentDeviceId: string;
  currentDeviceName: string;
  registeredDevices: UserDevice[];
  activeDevices: UserDevice[];
  deviceCount: number;
  maxDevices: number;
}

/**
 * Synchronous local device check (used for offline mode / immediate initial state).
 */
export function verifyDeviceAccess(userId: string): DeviceCheckResult {
  const currentId = getCurrentDeviceId();
  const currentName = getFriendlyDeviceName();
  const currentType = getCurrentDeviceType();
  const userDevices = getUserDevices(userId);

  const existingDevice = userDevices.find((d) => d.deviceId === currentId);

  if (existingDevice) {
    existingDevice.lastActiveAt = new Date().toISOString();
    existingDevice.deviceType = existingDevice.deviceType || currentType;
    saveAllRegisteredDevices(
      getAllRegisteredDevices().map((d) =>
        d.deviceId === currentId && d.userId === userId ? existingDevice : d
      )
    );
    void upsertUserDeviceToSupabase(existingDevice);

    return {
      allowed: true,
      isRegistered: true,
      currentDeviceId: currentId,
      currentDeviceName: currentName,
      registeredDevices: userDevices,
      activeDevices: userDevices,
      deviceCount: userDevices.length,
      maxDevices: MAX_ALLOWED_DEVICES,
    };
  }

  if (userDevices.length < MAX_ALLOWED_DEVICES) {
    const newDevice: UserDevice = {
      deviceId: currentId,
      userId,
      deviceName: currentName,
      deviceType: currentType,
      registeredAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };

    const updated = [...getAllRegisteredDevices(), newDevice];
    saveAllRegisteredDevices(updated);
    void upsertUserDeviceToSupabase(newDevice);

    const nextDevices = [...userDevices, newDevice];
    return {
      allowed: true,
      isRegistered: true,
      currentDeviceId: currentId,
      currentDeviceName: currentName,
      registeredDevices: nextDevices,
      activeDevices: nextDevices,
      deviceCount: nextDevices.length,
      maxDevices: MAX_ALLOWED_DEVICES,
    };
  }

  return {
    allowed: false,
    isRegistered: false,
    currentDeviceId: currentId,
    currentDeviceName: currentName,
    registeredDevices: userDevices,
    activeDevices: userDevices,
    deviceCount: userDevices.length,
    maxDevices: MAX_ALLOWED_DEVICES,
  };
}

/**
 * Authoritative async device check backed by Supabase 'user_devices'.
 * Enforces the 2-device cap across multiple physical devices (laptop, phone, tablet).
 * Gracefully falls back to local cache when offline.
 */
export async function verifyDeviceAccessAsync(userId: string): Promise<DeviceCheckResult> {
  const currentId = getCurrentDeviceId();
  const currentName = getFriendlyDeviceName();
  const currentType = getCurrentDeviceType();

  const isOnline = typeof navigator === "undefined" ? true : navigator.onLine;
  if (!isOnline) {
    return verifyDeviceAccess(userId);
  }

  try {
    const remoteDevices = await getUserDevicesFromSupabase(userId);
    const existingDevice = remoteDevices.find((d) => d.deviceId === currentId);

    if (existingDevice) {
      const updatedDevice: UserDevice = {
        ...existingDevice,
        deviceName: currentName,
        deviceType: existingDevice.deviceType || currentType,
        lastActiveAt: new Date().toISOString(),
      };
      await upsertUserDeviceToSupabase(updatedDevice);
      const nextDevices = remoteDevices.map((d) =>
        d.deviceId === currentId ? updatedDevice : d
      );
      cacheUserDevices(nextDevices, userId);

      return {
        allowed: true,
        isRegistered: true,
        currentDeviceId: currentId,
        currentDeviceName: currentName,
        registeredDevices: nextDevices,
        activeDevices: nextDevices,
        deviceCount: nextDevices.length,
        maxDevices: MAX_ALLOWED_DEVICES,
      };
    }

    if (remoteDevices.length < MAX_ALLOWED_DEVICES) {
      const newDevice: UserDevice = {
        deviceId: currentId,
        userId,
        deviceName: currentName,
        deviceType: currentType,
        registeredAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      };
      await upsertUserDeviceToSupabase(newDevice);
      const nextDevices = [...remoteDevices, newDevice];
      cacheUserDevices(nextDevices, userId);

      return {
        allowed: true,
        isRegistered: true,
        currentDeviceId: currentId,
        currentDeviceName: currentName,
        registeredDevices: nextDevices,
        activeDevices: nextDevices,
        deviceCount: nextDevices.length,
        maxDevices: MAX_ALLOWED_DEVICES,
      };
    }

    // Limit reached (>= 2 devices already registered in Supabase)
    cacheUserDevices(remoteDevices, userId);
    return {
      allowed: false,
      isRegistered: false,
      currentDeviceId: currentId,
      currentDeviceName: currentName,
      registeredDevices: remoteDevices,
      activeDevices: remoteDevices,
      deviceCount: remoteDevices.length,
      maxDevices: MAX_ALLOWED_DEVICES,
    };
  } catch {
    return verifyDeviceAccess(userId);
  }
}

/**
 * Deregisters a device locally and in Supabase, freeing up a device slot for the user.
 */
export function deregisterDevice(userId: string, targetDeviceId: string): boolean {
  const all = getAllRegisteredDevices();
  const filtered = all.filter(
    (d) => !(d.userId === userId && d.deviceId === targetDeviceId)
  );
  saveAllRegisteredDevices(filtered);
  void deleteUserDeviceFromSupabase(userId, targetDeviceId);
  return true;
}

export async function deregisterDeviceAsync(
  userId: string,
  targetDeviceId: string,
): Promise<boolean> {
  const all = getAllRegisteredDevices();
  const filtered = all.filter(
    (d) => !(d.userId === userId && d.deviceId === targetDeviceId)
  );
  saveAllRegisteredDevices(filtered);
  return deleteUserDeviceFromSupabase(userId, targetDeviceId);
}
