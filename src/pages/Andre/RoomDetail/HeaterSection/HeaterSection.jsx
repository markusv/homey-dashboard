import React from "react";
import classNames from "classnames";
import { ClimateDial } from "../ClimateDial/ClimateDial";
import { useLiveHeater } from "../../hooks/useLiveHeater";
import { getHeaterSetpoint } from "../../helpers/getHeaterSetpoint";
import { Skeleton } from "../../common/Skeleton/Skeleton";

const formatTemp = (value) =>
  typeof value === "number" ? `${value.toFixed(1)}°` : "–";

export const HeaterSection = ({ deviceId, devices }) => {
  const heater = useLiveHeater(deviceId, devices);
  const loading = !heater.available;

  const heating =
    heater.on && typeof heater.power === "number" && heater.power > 0;
  const setpoint = heater.canSetTarget
    ? getHeaterSetpoint(heater.target, heater.indoor)
    : null;

  return (
    <section
      className={classNames("andre-section", "andre-heater", {
        "andre-heater--on": heater.on,
      })}
      aria-busy={loading || undefined}
    >
      <h2 className="andre-section-title">Panelovn</h2>
      {loading || heater.canSetTarget ? (
        <ClimateDial
          value={setpoint}
          min={heater.min}
          max={heater.max}
          pending={heater.pending || loading}
          loading={loading}
        />
      ) : (
        <div className="andre-heater-temp">{formatTemp(heater.indoor)}</div>
      )}
      <div className="andre-heater-sub">
        {loading ? (
          <Skeleton className="andre-skeleton--line" />
        ) : (
          <>
            Inne {formatTemp(heater.indoor)}
            {typeof heater.power === "number"
              ? ` · ${Math.round(heater.power)} W`
              : ""}
          </>
        )}
      </div>
      <div className="andre-heatpump-modes" role="group" aria-label="Panelovn">
        <button
          type="button"
          className={classNames("andre-heatpump-mode", {
            "andre-heatpump-mode--active": heater.on,
          })}
          aria-pressed={heater.on}
          disabled={heater.pending || loading}
          onClick={() => {
            if (!heater.on) heater.togglePower();
          }}
        >
          På
        </button>
        <button
          type="button"
          className={classNames("andre-heatpump-mode", {
            "andre-heatpump-mode--active": !heater.on && !loading,
          })}
          aria-pressed={!heater.on && !loading}
          disabled={heater.pending || loading}
          onClick={() => {
            if (heater.on) heater.togglePower();
          }}
        >
          Av
        </button>
      </div>
      <div className="andre-heater-status">
        {loading ? (
          <Skeleton className="andre-skeleton--line" />
        ) : (
          <>
            {heater.on ? (heating ? "Varmer" : "På") : "Av"}
            {typeof heater.target === "number"
              ? ` · ${heater.target.toFixed(1)}° mål`
              : ""}
          </>
        )}
      </div>
      {(loading || typeof heater.daily === "number") && (
        <div className="andre-heater-energy">
          {loading ? (
            <Skeleton className="andre-skeleton--line" />
          ) : (
            `I dag ${heater.daily.toFixed(1)} kWh`
          )}
        </div>
      )}
    </section>
  );
};
