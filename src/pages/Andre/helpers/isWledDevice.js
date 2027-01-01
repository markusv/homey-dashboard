const WLED_CAPABILITIES = ["wled_effect", "wled_palette", "wled_preset"];

export const isWledDevice = (device) => {
  const caps =
    device?.capabilities || Object.keys(device?.capabilitiesObj || {});
  return WLED_CAPABILITIES.some((capability) => caps.includes(capability));
};
