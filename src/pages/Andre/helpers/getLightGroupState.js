import { lightsSupportCapability, lightsWithCapability } from "./getRoomLights";
import { getLightGroupColor } from "./lightColor";

export const isLightGroupOn = (lights = []) => {
  const onoffLights = lightsWithCapability(lights, "onoff").filter(
    (light) => light?.available !== false
  );
  if (!onoffLights.length) return false;
  return onoffLights.some(
    (light) => light?.capabilitiesObj?.onoff?.value === true
  );
};

export const getLightGroupDim = (lights = []) => {
  const dimLights = lightsWithCapability(lights, "dim").filter(
    (light) => typeof light?.capabilitiesObj?.dim?.value === "number"
  );
  if (!dimLights.length) return 1;
  const sum = dimLights.reduce(
    (total, light) => total + (light.capabilitiesObj.dim.value || 0),
    0
  );
  return sum / dimLights.length;
};

export const getLightGroupState = (lights = []) => ({
  lights,
  on: isLightGroupOn(lights),
  dim: getLightGroupDim(lights),
  color: getLightGroupColor(lights),
  supportsDim: lightsSupportCapability(lights, "dim"),
  supportsColor: lightsSupportCapability(lights, "light_hue"),
});
