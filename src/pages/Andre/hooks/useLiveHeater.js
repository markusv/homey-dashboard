import { useCallback, useEffect, useMemo, useRef } from "react";
import { useGetDevice } from "../../../components/Devices/helpers/useGetDevice";
import { updateCapabilityOnDevice } from "../../../components/Devices/helpers/updateCapabolityOnDevice";
import { getHomey } from "../../../helpers/getHomey";
import { subscribeDeviceCapability } from "../helpers/subscribeDeviceCapability";
import { getHeaterSetpoint } from "../helpers/getHeaterSetpoint";
import { useActionLock } from "./useActionLock";
import { getDeviceById } from "../helpers/getDeviceById";

const TRACKED_CAPS = [
  "onoff",
  "measure_temperature",
  "measure_power",
  "measure_daily_power",
  "target_temperature",
  "individual_control",
];

export const useLiveHeater = (deviceId, devices) => {
  const [device, setDevice] = useGetDevice(
    deviceId,
    getDeviceById(devices, deviceId)
  );
  const [run, pending] = useActionLock();
  const deviceRef = useRef(device);
  deviceRef.current = device;
  const homeyDeviceRef = useRef(null);
  if (device?.id && typeof device.makeCapabilityInstance === "function") {
    homeyDeviceRef.current = device;
  }

  const capsKey = useMemo(() => {
    if (!device?.capabilities?.length) return "";
    return TRACKED_CAPS.filter((cap) => device.capabilities.includes(cap)).join(
      "|"
    );
  }, [device]);

  useEffect(() => {
    const homeyDevice = homeyDeviceRef.current;
    if (!homeyDevice || !capsKey) return undefined;
    const tracked = TRACKED_CAPS.filter((cap) =>
      homeyDevice.capabilities?.includes(cap)
    );
    const unsubs = tracked.map((capability) =>
      subscribeDeviceCapability(homeyDevice, capability, (value) => {
        setDevice((current) =>
          current
            ? updateCapabilityOnDevice(current, capability, value)
            : current
        );
      })
    );
    return () => unsubs.forEach((unsub) => unsub());
  }, [device?.id, capsKey, setDevice]);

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

  const on = device?.capabilitiesObj?.onoff?.value === true;
  const indoor = device?.capabilitiesObj?.measure_temperature?.value;
  const power = device?.capabilitiesObj?.measure_power?.value;
  const daily = device?.capabilitiesObj?.measure_daily_power?.value;
  const target = device?.capabilitiesObj?.target_temperature?.value;
  const individual =
    device?.capabilitiesObj?.individual_control?.value === true;
  const targetMeta = device?.capabilitiesObj?.target_temperature;
  const min = typeof targetMeta?.min === "number" ? targetMeta.min : 4;
  const max = typeof targetMeta?.max === "number" ? targetMeta.max : 35;
  const step = typeof targetMeta?.step === "number" ? targetMeta.step : 0.5;
  const canSetTarget = targetMeta?.setable === true;

  const togglePower = useCallback(
    () =>
      run(async () => {
        const current = deviceRef.current;
        if (!current?.id) return;
        const next = !(current.capabilitiesObj?.onoff?.value === true);
        await setCapability("onoff", next);
      }),
    [run, setCapability]
  );

  const nudgeTarget = useCallback(
    (direction) =>
      run(async () => {
        const current = deviceRef.current;
        if (!current?.id || !canSetTarget) return;
        if (current.capabilitiesObj?.individual_control?.value !== true) {
          await setCapability("individual_control", true);
        }
        const liveTarget = current.capabilitiesObj?.target_temperature?.value;
        const liveIndoor = current.capabilitiesObj?.measure_temperature?.value;
        const start = getHeaterSetpoint(liveTarget, liveIndoor);
        const next = Math.min(max, Math.max(min, start + direction * step));
        await setCapability("target_temperature", next);
      }),
    [canSetTarget, max, min, run, setCapability, step]
  );

  return {
    available: Boolean(device),
    on,
    indoor: typeof indoor === "number" ? indoor : null,
    power: typeof power === "number" ? power : null,
    daily: typeof daily === "number" ? daily : null,
    target: typeof target === "number" ? target : null,
    individual,
    canSetTarget,
    min,
    max,
    pending,
    togglePower,
    decrease: () => nudgeTarget(-1),
    increase: () => nudgeTarget(1),
  };
};
