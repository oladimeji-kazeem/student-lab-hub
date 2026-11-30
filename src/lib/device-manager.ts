// Device Binding & 2-Device Limit Manager for GardiaLab Ebooks
import type { UserDevice } from "./ebook-data";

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
  try {
    localStorage.setItem(USER_DEVICES_STORE_KEY, JSON.stringify(devices));
  } catch {
    // Ignore storage quota
  }
}

/**
 * Gets all active devices for a specific user ID.
 */
export function getUserDevices(userId: string): UserDevice[] {
  const all = getAllRegisteredDevices();
  return all.filter((d) => d.userId === userId);
}

export const getRegisteredDevices = getUserDevices;

export interface DeviceCheckResult {
  allowed: boolean;
  isRegistered: boolean;
  currentDeviceId: string;
  currentDeviceName: string;
  registeredDevices: UserDevice[];
  deviceCount: number;
  maxDevices: number;
}

/**
 * Checks whether the current device is authorized to open and read protected ebooks.
 * Strictly limits device use to a maximum of two (2) devices.
 */
export function verifyDeviceAccess(userId: string): DeviceCheckResult {
  const currentId = getCurrentDeviceId();
  const currentName = getFriendlyDeviceName();
  const userDevices = getUserDevices(userId);

  const existingDevice = userDevices.find((d) => d.deviceId === currentId);

  if (existingDevice) {
    // Device already registered: update heartbeat timestamp
    existingDevice.lastActiveAt = new Date().toISOString();
    saveAllRegisteredDevices(
      getAllRegisteredDevices().map((d) =>
        d.deviceId === currentId && d.userId === userId ? existingDevice : d
      )
    );

    return {
      allowed: true,
      isRegistered: true,
      currentDeviceId: currentId,
      currentDeviceName: currentName,
      registeredDevices: userDevices,
      deviceCount: userDevices.length,
      maxDevices: MAX_ALLOWED_DEVICES,
    };
  }

  // Device not registered yet: check if under limit
  if (userDevices.length < MAX_ALLOWED_DEVICES) {
    const newDevice: UserDevice = {
      deviceId: currentId,
      userId,
      deviceName: currentName,
      registeredAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };

    const updated = [...getAllRegisteredDevices(), newDevice];
    saveAllRegisteredDevices(updated);

    return {
      allowed: true,
      isRegistered: true,
      currentDeviceId: currentId,
      currentDeviceName: currentName,
      registeredDevices: [...userDevices, newDevice],
      deviceCount: userDevices.length + 1,
      maxDevices: MAX_ALLOWED_DEVICES,
    };
  }

  // Limit reached (>= 2 devices already registered)
  return {
    allowed: false,
    isRegistered: false,
    currentDeviceId: currentId,
    currentDeviceName: currentName,
    registeredDevices: userDevices,
    deviceCount: userDevices.length,
    maxDevices: MAX_ALLOWED_DEVICES,
  };
}

/**
 * Deregisters a device by ID, freeing up a device slot for the user.
 */
export function deregisterDevice(userId: string, targetDeviceId: string): boolean {
  const all = getAllRegisteredDevices();
  const filtered = all.filter(
    (d) => !(d.userId === userId && d.deviceId === targetDeviceId)
  );
  saveAllRegisteredDevices(filtered);
  return true;
}
