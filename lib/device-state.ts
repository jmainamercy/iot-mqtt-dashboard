export interface DeviceState {
  temperature: number;
  humidity: number;
  isOnline: boolean;
  lastSeen: number;
}

const globalForDevice = globalThis as unknown as {
  deviceState: DeviceState | undefined;
};

export const deviceState = globalForDevice.deviceState ?? {
  temperature: 0,
  humidity: 0,
  isOnline: false,
  lastSeen: 0,
};

if (process.env.NODE_ENV !== "production") {
  globalForDevice.deviceState = deviceState;
}

export function updateDeviceMetrics(temp: number, humid: number) {
  deviceState.temperature = temp;
  deviceState.humidity = humid;
  deviceState.isOnline = true;
  deviceState.lastSeen = Date.now();
}

export function checkDeviceTimeout(timeoutMs: number = 15000): boolean {
  if (deviceState.lastSeen === 0) return false;
  
  const isStale = Date.now() - deviceState.lastSeen > timeoutMs;
  if (isStale) {
    deviceState.isOnline = false;
  }
  return deviceState.isOnline;
}
