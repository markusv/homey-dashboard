import {
  AIR_QUALITY_DETAIL_EXTRAS,
  AIR_QUALITY_METRICS,
} from "./airQuality.constants";

const metricsOnDevice = (device, metrics) => {
  if (!device?.capabilities?.length) return [];
  return metrics.filter((metric) =>
    device.capabilities.includes(metric.capability)
  );
};

export const getDetailMetrics = (device) =>
  [
    ...metricsOnDevice(device, AIR_QUALITY_METRICS),
    ...metricsOnDevice(device, AIR_QUALITY_DETAIL_EXTRAS),
  ].sort((a, b) => a.detailPriority - b.detailPriority);
