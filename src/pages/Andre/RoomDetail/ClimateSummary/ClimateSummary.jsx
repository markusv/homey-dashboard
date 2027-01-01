import React from "react";
import { useGetDevice } from "../../../../components/Devices/helpers/useGetDevice";
import { useMakeCapabilityInstance } from "../../../../components/Devices/helpers/useMakeCapabilityInstance";
import { useCapabilityInsights } from "../../hooks/useCapabilityInsights";
import { useOutdoorTemperature } from "../../hooks/useOutdoorTemperature";
import { getNumericRange } from "../../helpers/getNumericRange";
import { getDeviceById } from "../../helpers/getDeviceById";
import { Skeleton } from "../../common/Skeleton/Skeleton";
import { ETG_2_HEATPUMP_ID } from "../../../../constants";

const formatTemp = (value) =>
  typeof value === "number" ? `${value.toFixed(1)}°` : "–";

const ClimateTileValue = ({ value, loading }) => (
  <div className="andre-climate-tile-value">
    {loading ? (
      <Skeleton className="andre-skeleton--tile-value" />
    ) : (
      formatTemp(value)
    )}
  </div>
);

export const ClimateSummary = ({ deviceId, devices }) => {
  const [device, setDevice] = useGetDevice(
    deviceId,
    getDeviceById(devices, deviceId)
  );
  useMakeCapabilityInstance(device, setDevice, "measure_temperature");
  const insights = useCapabilityInsights(
    deviceId,
    "measure_temperature",
    "day"
  );
  const outdoor = useOutdoorTemperature(devices);

  const liveTemp = device?.capabilitiesObj?.measure_temperature?.value;
  const indoor =
    typeof liveTemp === "number"
      ? liveTemp
      : typeof insights.current === "number"
        ? insights.current
        : null;
  const range = getNumericRange(insights.points);
  const indoorLoading = indoor == null && !device;
  const outdoorLoading =
    outdoor == null && !getDeviceById(devices, ETG_2_HEATPUMP_ID);
  const dayLoading = !range && insights.status !== "error";

  return (
    <div className="andre-climate-summary">
      <article className="andre-climate-tile">
        <div className="andre-climate-tile-label">Inne</div>
        <ClimateTileValue value={indoor} loading={indoorLoading} />
      </article>
      <article className="andre-climate-tile">
        <div className="andre-climate-tile-label">Ute</div>
        <ClimateTileValue value={outdoor} loading={outdoorLoading} />
      </article>
      <article className="andre-climate-tile">
        <div className="andre-climate-tile-label">Døgn</div>
        <div className="andre-climate-tile-value">
          {range ? (
            `${range.min.toFixed(1)}–${range.max.toFixed(1)}°`
          ) : dayLoading ? (
            <Skeleton className="andre-skeleton--tile-value" />
          ) : (
            "–"
          )}
        </div>
      </article>
    </div>
  );
};
