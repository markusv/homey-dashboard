import React from "react";
import { ClimateDial } from "../ClimateDial/ClimateDial";
import { useLiveFloorHeat } from "../../hooks/useLiveFloorHeat";

const formatTemp = (value) =>
  typeof value === "number" ? `${value.toFixed(1)}°` : "–";

export const FloorHeatSection = ({ deviceId, title = "Gulvvarme" }) => {
  const heat = useLiveFloorHeat(deviceId);
  if (!heat.available) return null;

  return (
    <section className="andre-section andre-floorheat">
      <h2 className="andre-section-title">{title}</h2>
      <ClimateDial
        value={heat.target}
        min={heat.min}
        max={heat.max}
        pending={heat.pending}
        onDecrease={heat.decrease}
        onIncrease={heat.increase}
      />
      <div className="andre-floorheat-sub">
        Gulv {formatTemp(heat.floor)} · Rom {formatTemp(heat.indoor)}
      </div>
      <div className="andre-floorheat-status">
        {heat.heating ? "Varmer" : heat.on ? "Holder varmen" : "Av"}
      </div>
      {typeof heat.power === "number" && (
        <div className="andre-floorheat-power">{Math.round(heat.power)} W</div>
      )}
    </section>
  );
};
