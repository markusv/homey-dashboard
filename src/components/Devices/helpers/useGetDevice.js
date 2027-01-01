import { useEffect, useState } from "react";
import { getHomey } from "../../../helpers/getHomey";

const matchingSeed = (deviceId, seedDevice) =>
  seedDevice?.id && seedDevice.id === deviceId ? seedDevice : undefined;

export const useGetDevice = (deviceId, seedDevice) => {
  const seed = matchingSeed(deviceId, seedDevice);
  const [device, setDevice] = useState(seed);

  useEffect(() => {
    if (!deviceId) {
      setDevice(undefined);
      return undefined;
    }

    setDevice((current) => {
      if (current?.id === deviceId) return current;
      return matchingSeed(deviceId, seedDevice);
    });

    let cancelled = false;
    const getD = async () => {
      try {
        const homeyApi = await getHomey();
        const nextDevice = await homeyApi.devices.getDevice({ id: deviceId });
        if (!cancelled) setDevice(nextDevice);
      } catch (e) {
        console.log("error in useGetDevice: ", e);
      }
    };
    getD();

    return () => {
      cancelled = true;
    };
  }, [deviceId, seedDevice]);

  return [device, setDevice];
};
