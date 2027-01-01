import { useCallback, useEffect, useRef, useState } from "react";
import { updateCapabilityOnDevice } from "../../../components/Devices/helpers/updateCapabolityOnDevice";
import {
  areLightsOn,
  getAverageDim,
  getPrimaryLight,
  getRoomLights,
  lightsSupportCapability,
  lightsWithCapability,
} from "../helpers/getRoomLights";
import { getLightGroupColor } from "../helpers/lightColor";
import { getRoomLightGroups } from "../helpers/getRoomLightGroups";
import { setCapabilityOnDevices } from "../helpers/setCapabilityOnDevices";
import { setLightColorOnDevices } from "../helpers/setLightColorOnDevices";
import { subscribeDeviceCapability } from "../helpers/subscribeDeviceCapability";
import { useActionLock } from "./useActionLock";
import { cssHexToHomey, hueToHomeyColor } from "../helpers/lightColor";
import { WLED_LOOKS } from "../RoomDetail/LightsSection/LightsSection.constants";

const TRACKED_CAPS = [
  "onoff",
  "dim",
  "light_hue",
  "light_saturation",
  "light_mode",
  "wled_effect",
  "wled_preset",
];

const resolveTargets = (lights, targetLights) =>
  targetLights?.length ? targetLights : lights;

export const useLiveRoomLights = (devices, room, zones) => {
  const [lights, setLights] = useState(() =>
    getRoomLights(devices, room, zones)
  );
  const [run, pending] = useActionLock();

  useEffect(() => {
    setLights(getRoomLights(devices, room, zones));
  }, [devices, room, zones]);

  const lightIdsKey = lights.map((light) => light.id).join("|");

  useEffect(() => {
    if (!devices || !lightIdsKey) return undefined;

    const deviceList = Array.isArray(devices)
      ? devices
      : Object.values(devices);
    const devicesById = new Map(
      deviceList.map((device) => [device.id, device])
    );
    const lightIds = lightIdsKey.split("|").filter(Boolean);

    const unsubscribers = lightIds.flatMap((lightId) => {
      const device = devicesById.get(lightId);
      if (!device) return [];

      const caps = TRACKED_CAPS.filter((capability) =>
        device.capabilities?.includes(capability)
      );

      return caps.map((capability) =>
        subscribeDeviceCapability(device, capability, (newValue) => {
          setLights((prev) =>
            prev.map((entry) =>
              entry.id === lightId
                ? updateCapabilityOnDevice(entry, capability, newValue)
                : entry
            )
          );
        })
      );
    });

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [lightIdsKey, devices]);

  const groups = getRoomLightGroups(lights);
  const primary = getPrimaryLight(lights, room);
  const statusLights = primary ? [primary] : lights;
  const on = areLightsOn(lights, room);
  const supportsDim = lightsSupportCapability(statusLights, "dim");
  const supportsColor = lightsSupportCapability(lights, "light_hue");
  const color = getLightGroupColor(
    lightsSupportCapability(statusLights, "light_hue") ? statusLights : lights
  );
  const dim = getAverageDim(lights, room);

  const wledLook =
    WLED_LOOKS.find((look) => {
      const wled = groups.wled[0];
      if (!wled) return false;
      return (
        String(wled.capabilitiesObj?.[look.capability]?.value) === look.value
      );
    })?.id ?? null;

  const toggleLights = useCallback(
    async (targetLights) => {
      const commandPool = resolveTargets(lights, targetLights);
      const groupOn = commandPool.some(
        (light) => light?.capabilitiesObj?.onoff?.value === true
      );
      const next = targetLights ? !groupOn : !on;
      const commandTargets = lightsWithCapability(commandPool, "onoff");
      if (!commandTargets.length) return;

      const commandIds = new Set(commandTargets.map((light) => light.id));

      setLights((prev) =>
        prev.map((light) => {
          if (!light.capabilities?.includes("onoff")) return light;
          if (!commandIds.has(light.id)) return light;
          return updateCapabilityOnDevice(light, "onoff", next);
        })
      );

      await run(() => setCapabilityOnDevices(commandTargets, "onoff", next));
    },
    [lights, on, run]
  );

  const setDim = useCallback(
    async (value, targetLights) => {
      const targets = lightsWithCapability(
        resolveTargets(lights, targetLights),
        "dim"
      );
      if (!targets.length) return;
      const commandIds = new Set(targets.map((light) => light.id));
      setLights((prev) =>
        prev.map((light) =>
          light.capabilities?.includes("dim") && commandIds.has(light.id)
            ? updateCapabilityOnDevice(light, "dim", value)
            : light
        )
      );
      await setCapabilityOnDevices(targets, "dim", value);
    },
    [lights]
  );

  const applyColor = useCallback(
    async (homeyColor, targetLights) => {
      if (!homeyColor) return;

      const pool = resolveTargets(lights, targetLights);
      const colorTargets = pool.filter(
        (light) =>
          light?.capabilities?.includes("light_hue") ||
          light?.capabilities?.includes("light_saturation") ||
          light?.capabilities?.includes("light_mode") ||
          light?.capabilities?.includes("light_temperature")
      );
      if (!colorTargets.length) return;

      const commandIds = new Set(colorTargets.map((light) => light.id));
      const isWhite = homeyColor.light_saturation === 0;

      setLights((prev) =>
        prev.map((light) => {
          if (!commandIds.has(light.id)) return light;
          let nextLight = light;
          if (light.capabilities?.includes("light_hue")) {
            nextLight = updateCapabilityOnDevice(
              nextLight,
              "light_hue",
              homeyColor.light_hue
            );
          }
          if (light.capabilities?.includes("light_saturation")) {
            nextLight = updateCapabilityOnDevice(
              nextLight,
              "light_saturation",
              homeyColor.light_saturation
            );
          }
          if (light.capabilities?.includes("light_mode")) {
            nextLight = updateCapabilityOnDevice(
              nextLight,
              "light_mode",
              isWhite ? "temperature" : "color"
            );
          }
          if (isWhite && light.capabilities?.includes("light_temperature")) {
            nextLight = updateCapabilityOnDevice(
              nextLight,
              "light_temperature",
              0.5
            );
          }
          if (!isWhite && light.capabilities?.includes("wled_effect")) {
            nextLight = updateCapabilityOnDevice(nextLight, "wled_effect", "0");
          }
          return nextLight;
        })
      );

      await run(() => setLightColorOnDevices(colorTargets, homeyColor));
    },
    [lights, run]
  );

  const setColor = useCallback(
    async (hex, targetLights) => {
      await applyColor(cssHexToHomey(hex), targetLights);
    },
    [applyColor]
  );

  const setHue = useCallback(
    async (hueDegrees, targetLights) => {
      await applyColor(hueToHomeyColor(hueDegrees), targetLights);
    },
    [applyColor]
  );

  const setWhite = useCallback(
    async (targetLights) => {
      await applyColor({ light_hue: 0.12, light_saturation: 0 }, targetLights);
    },
    [applyColor]
  );

  const setWledLook = useCallback(
    async (lookId) => {
      const look = WLED_LOOKS.find((entry) => entry.id === lookId);
      const targets = lightsWithCapability(groups.wled, look?.capability);
      if (!look || !targets.length) return;

      const commandIds = new Set(targets.map((light) => light.id));
      setLights((prev) =>
        prev.map((light) =>
          commandIds.has(light.id)
            ? updateCapabilityOnDevice(light, look.capability, look.value)
            : light
        )
      );
      await run(() =>
        setCapabilityOnDevices(targets, look.capability, look.value)
      );
    },
    [groups.wled, run]
  );

  return {
    lights,
    groups,
    on,
    dim,
    color,
    supportsDim,
    supportsColor,
    pending,
    wledLook,
    toggleLights,
    setDim,
    setColor,
    setHue,
    setWhite,
    setWledLook,
  };
};

export const useDebouncedDim = (dim, setDim) => {
  const [localDim, setLocalDim] = useState(dim);
  const localDimRef = useRef(dim);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (draggingRef.current) return;
    localDimRef.current = dim;
    setLocalDim(dim);
  }, [dim]);

  return [
    localDim,
    (value) => {
      draggingRef.current = true;
      localDimRef.current = value;
      setLocalDim(value);
    },
    () => {
      draggingRef.current = false;
      setDim(localDimRef.current);
    },
  ];
};
