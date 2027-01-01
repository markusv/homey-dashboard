import { useEffect, useMemo, useRef, useState } from "react";
import { useGetDevice } from "../../../components/Devices/helpers/useGetDevice";
import { getDeviceById } from "../helpers/getDeviceById";
import { updateCapabilityOnDevice } from "../../../components/Devices/helpers/updateCapabolityOnDevice";
import { subscribeDeviceCapability } from "../helpers/subscribeDeviceCapability";
import { getRoomAirQualityDeviceId } from "../helpers/getRoomAirQualityDevice";
import { getAirthingsOverallStatus } from "../helpers/getAirthingsOverallStatus";
import { getDetailMetrics } from "../helpers/getDetailMetrics";
import { getMetricReading } from "../helpers/getMetricReading";
import { getMetricsForDevice } from "../helpers/getMetricsForDevice";

export const useLiveAirQuality = (devices, room) => {
  const deviceId = useMemo(
    () => getRoomAirQualityDeviceId(devices, room),
    [devices, room]
  );
  const [device, setDevice] = useGetDevice(
    deviceId,
    getDeviceById(devices, deviceId)
  );
  const [liveValues, setLiveValues] = useState({});
  const homeyDeviceRef = useRef(null);
  if (device?.id && typeof device.makeCapabilityInstance === "function") {
    homeyDeviceRef.current = device;
  }

  const metrics = useMemo(() => getMetricsForDevice(device), [device]);
  const detailMetrics = useMemo(() => getDetailMetrics(device), [device]);
  const metricsKey = detailMetrics.map((metric) => metric.capability).join("|");

  useEffect(() => {
    const homeyDevice = homeyDeviceRef.current;
    if (!homeyDevice || !metricsKey) {
      setLiveValues({});
      return undefined;
    }

    const tracked = getDetailMetrics(homeyDevice);

    setLiveValues(
      tracked.reduce((acc, metric) => {
        const value = homeyDevice.capabilitiesObj?.[metric.capability]?.value;
        if (typeof value === "number") {
          acc[metric.capability] = value;
        }
        return acc;
      }, {})
    );

    const unsubs = tracked.map((metric) =>
      subscribeDeviceCapability(homeyDevice, metric.capability, (value) => {
        setLiveValues((prev) => ({ ...prev, [metric.capability]: value }));
        setDevice((current) =>
          current
            ? updateCapabilityOnDevice(current, metric.capability, value)
            : current
        );
      })
    );

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [device?.id, metricsKey, setDevice]);

  const readings = useMemo(
    () =>
      metrics
        .map((metric) => getMetricReading(metric, device, liveValues))
        .filter(Boolean),
    [device, liveValues, metrics]
  );

  const detailReadings = useMemo(
    () =>
      detailMetrics
        .map((metric) => getMetricReading(metric, device, liveValues))
        .filter(Boolean),
    [detailMetrics, device, liveValues]
  );

  const overallStatus = useMemo(
    () => getAirthingsOverallStatus(readings),
    [readings]
  );

  return {
    deviceId,
    hasAirQuality: metrics.length > 0,
    readings,
    detailReadings,
    detailMetrics,
    overallStatus,
  };
};
