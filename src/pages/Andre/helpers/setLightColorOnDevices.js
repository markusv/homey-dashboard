import { getHomey } from "../../../helpers/getHomey";

/**
 * Hue needs hue and saturation together. Sending them one after another
 * fails while either value is still null.
 */
export const setLightColorOnDevices = async (devices, homeyColor) => {
  if (!devices?.length || !homeyColor) return;
  const homeyApi = await getHomey();
  const isWhite = homeyColor.light_saturation === 0;

  await Promise.allSettled(
    devices.map(async (device) => {
      const commands = [];

      if (device.capabilities?.includes("wled_effect") && !isWhite) {
        commands.push({ capabilityId: "wled_effect", value: "0" });
      }

      if (device.capabilities?.includes("light_mode")) {
        commands.push({
          capabilityId: "light_mode",
          value: isWhite ? "temperature" : "color",
        });
      }

      if (isWhite) {
        if (device.capabilities?.includes("light_temperature")) {
          commands.push({
            capabilityId: "light_temperature",
            value: 0.5,
          });
        }
      } else {
        if (device.capabilities?.includes("light_hue")) {
          commands.push({
            capabilityId: "light_hue",
            value: homeyColor.light_hue,
          });
        }
        if (device.capabilities?.includes("light_saturation")) {
          commands.push({
            capabilityId: "light_saturation",
            value: homeyColor.light_saturation,
          });
        }
      }

      await Promise.all(
        commands.map(({ capabilityId, value }) =>
          homeyApi.devices.setCapabilityValue({
            deviceId: device.id,
            capabilityId,
            value,
          })
        )
      );
    })
  );
};
