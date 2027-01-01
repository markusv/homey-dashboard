export const getDeviceById = (devices, deviceId) => {
  if (!deviceId || !devices) return undefined;

  if (!Array.isArray(devices) && devices[deviceId]?.id === deviceId) {
    return devices[deviceId];
  }

  const list = Array.isArray(devices) ? devices : Object.values(devices);
  return list.find((device) => device?.id === deviceId);
};
