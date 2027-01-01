import { isWledDevice } from "./isWledDevice";

export const getRoomLightGroups = (lights = []) => {
  const wled = lights.filter((light) => isWledDevice(light));
  const ceiling = lights.filter((light) => !isWledDevice(light));

  return {
    all: lights,
    ceiling,
    wled,
    hasSplit: wled.length > 0 && ceiling.length > 0,
  };
};
