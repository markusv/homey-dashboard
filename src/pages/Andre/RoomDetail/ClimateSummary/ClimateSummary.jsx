import React from "react";
import { useGetDevice } from "../../../../components/Devices/helpers/useGetDevice";
import { useMakeCapabilityInstance } from "../../../../components/Devices/helpers/useMakeCapabilityInstance";
import { useCapabilityInsights } from "../../hooks/useCapabilityInsights";
import { useOutdoorTemperature } from "../../hooks/useOutdoorTemperature";
import { getNumericRange } from "../../helpers/getNumericRange";

const formatTemp = (value) =>
  typeof value === "number" ? `${value.toFixed(1)}°` : "–";

export const ClimateSummary = ({ deviceId }) => {
  const [device, setDevice] = useGetDevice(deviceId);
  useMakeCapabilityInstance(device, setDevice, "measure_temperature");
  const insights = useCapabilityInsights(
    deviceId,
    "measure_temperature",
    "day"
  );
  const outdoor = useOutdoorTemperature();

  const liveTemp = device?.capabilitiesObj?.measure_temperature?.value;
  const indoor =
    typeof liveTemp === "number"
      ? liveTemp
      : typeof insights.current === "number"
        ? insights.current
        : null;
  const range = getNumericRange(insights.points);

  return (
    <div className="andre-climate-summary">
      <article className="andre-climate-tile">
        <div className="andre-climate-tile-label">Inne</div>
        <div className="andre-climate-tile-value">{formatTemp(indoor)}</div>
      </article>
      <article className="andre-climate-tile">
        <div className="andre-climate-tile-label">Ute</div>
        <div className="andre-climate-tile-value">{formatTemp(outdoor)}</div>
      </article>
      <article className="andre-climate-tile">
        <div className="andre-climate-tile-label">Døgn</div>
        <div className="andre-climate-tile-value">
          {range ? `${range.min.toFixed(1)}–${range.max.toFixed(1)}°` : "–"}
        </div>
      </article>
    </div>
  );
};
