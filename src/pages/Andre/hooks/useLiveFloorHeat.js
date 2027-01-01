import { useCallback, useEffect, useRef } from "react";
import { useGetDevice } from "../../../components/Devices/helpers/useGetDevice";
import { updateCapabilityOnDevice } from "../../../components/Devices/helpers/updateCapabolityOnDevice";
import { getHomey } from "../../../helpers/getHomey";
import { subscribeDeviceCapability } from "../helpers/subscribeDeviceCapability";
import { useActionLock } from "./useActionLock";

const TRACKED_CAPS = [
  "onoff",
  "target_temperature",
  "measure_temperature",
  "measure_temperature.floor",
  "thermostat_state",
  "measure_power",
];

export const useLiveFloorHeat = (deviceId) => {
  const [device, setDevice] = useGetDevice(deviceId);
  const [run, pending] = useActionLock();
  const deviceRef = useRef(device);
  deviceRef.current = device;

  useEffect(() => {
    if (!device) return undefined;
    const tracked = TRACKED_CAPS.filter((cap) =>
      device.capabilities?.includes(cap)
    );
    const unsubs = tracked.map((capability) =>
      subscribeDeviceCapability(device, capability, (value) => {
        setDevice((current) =>
          current
            ? updateCapabilityOnDevice(current, capability, value)
            : current
        );
      })
    );
    return () => unsubs.forEach((unsub) => unsub());
  }, [device, setDevice]);

  const setCapability = useCallback(
    async (capabilityId, value) => {
      const current = deviceRef.current;
      if (!current?.id) return;
      setDevice(updateCapabilityOnDevice(current, capabilityId, value));
      const homeyApi = await getHomey();
      await homeyApi.devices.setCapabilityValue({
        deviceId: current.id,
        capabilityId,
        value,
      });
    },
    [setDevice]
  );

  const targetMeta = device?.capabilitiesObj?.target_temperature;
  const target = targetMeta?.value;
  const min = typeof targetMeta?.min === "number" ? targetMeta.min : 5;
  const max = typeof targetMeta?.max === "number" ? targetMeta.max : 40;
  const step = typeof targetMeta?.step === "number" ? targetMeta.step : 0.5;
  const floor = device?.capabilitiesObj?.["measure_temperature.floor"]?.value;
  const indoor = device?.capabilitiesObj?.measure_temperature?.value;
  const heating = device?.capabilitiesObj?.thermostat_state?.value === true;
  const power = device?.capabilitiesObj?.measure_power?.value;
  const on = device?.capabilitiesObj?.onoff?.value === true;

  const nudgeTarget = useCallback(
    (direction) =>
      run(async () => {
        if (typeof target !== "number") return;
        const next = Math.min(max, Math.max(min, target + direction * step));
        await setCapability("target_temperature", next);
      }),
    [max, min, run, setCapability, step, target]
  );

  return {
    available: Boolean(device),
    on,
    heating,
    target: typeof target === "number" ? target : null,
    floor: typeof floor === "number" ? floor : null,
    indoor: typeof indoor === "number" ? indoor : null,
    power: typeof power === "number" ? power : null,
    min,
    max,
    pending,
    decrease: () => nudgeTarget(-1),
    increase: () => nudgeTarget(1),
  };
};
