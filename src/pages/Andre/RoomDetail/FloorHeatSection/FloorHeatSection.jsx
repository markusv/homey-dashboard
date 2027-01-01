import React from "react";
import { ClimateDial } from "../ClimateDial/ClimateDial";
import { useLiveFloorHeat } from "../../hooks/useLiveFloorHeat";
import { Skeleton } from "../../common/Skeleton/Skeleton";

const formatTemp = (value) =>
  typeof value === "number" ? `${value.toFixed(1)}°` : "–";

export const FloorHeatSection = ({
  deviceId,
  devices,
  title = "Gulvvarme",
}) => {
  const heat = useLiveFloorHeat(deviceId, devices);
  const loading = !heat.available;

  return (
    <section
      className="andre-section andre-floorheat"
      aria-busy={loading || undefined}
    >
      <h2 className="andre-section-title">{title}</h2>
      <ClimateDial
        value={heat.target}
        min={heat.min}
        max={heat.max}
        pending={heat.pending || loading}
        loading={loading}
      />
      <div className="andre-floorheat-sub">
        {loading ? (
          <Skeleton className="andre-skeleton--line" />
        ) : (
          <>
            Gulv {formatTemp(heat.floor)} · Rom {formatTemp(heat.indoor)}
          </>
        )}
      </div>
      <div className="andre-floorheat-status">
        {loading ? (
          <Skeleton className="andre-skeleton--line" />
        ) : heat.heating ? (
          "Varmer"
        ) : heat.on ? (
          "Holder varmen"
        ) : (
          "Av"
        )}
      </div>
      {(loading || typeof heat.power === "number") && (
        <div className="andre-floorheat-power">
          {loading ? (
            <Skeleton className="andre-skeleton--line" />
          ) : (
            `${Math.round(heat.power)} W`
          )}
        </div>
      )}
    </section>
  );
};
