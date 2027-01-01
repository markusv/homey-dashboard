import React from "react";
import classNames from "classnames";
import { ClimateDial } from "../ClimateDial/ClimateDial";
import { FanArc } from "./FanArc/FanArc";
import { useLiveHeatPump } from "./hooks/useLiveHeatPump";
import { MODE_META } from "./HeatPumpSection.constants";
import { Skeleton } from "../../common/Skeleton/Skeleton";

const formatTemp = (value) =>
  typeof value === "number" ? `${value.toFixed(1)}°` : "–";

const LOADING_MODES = ["heating", "cooling"];

export const HeatPumpSection = ({ deviceId, devices }) => {
  const heatPump = useLiveHeatPump(deviceId, devices);
  const {
    available,
    on,
    mode,
    target,
    indoor,
    outdoor,
    fanSpeed,
    fanMode,
    powerful,
    availableModes,
    targetMin,
    targetMax,
    pending,
    togglePower,
    setMode,
    setFanMode,
    nudgeTarget,
    togglePowerful,
  } = heatPump;
  const loading = !available;
  const modes = availableModes.length ? availableModes : LOADING_MODES;

  const accent = loading
    ? "rgba(255,255,255,0.45)"
    : !on
      ? "rgba(255,255,255,0.45)"
      : mode === "cooling"
        ? "#60a5fa"
        : "#fb923c";

  const status = !on ? "Av" : mode === "cooling" ? "Kjøler" : "Varmer";

  return (
    <section
      className={classNames("andre-section", "andre-heatpump", {
        "andre-heatpump--on": on,
        "andre-heatpump--heat": on && mode === "heating",
        "andre-heatpump--cool": on && mode === "cooling",
        "andre-heatpump--pending": pending || loading,
      })}
      aria-busy={loading || undefined}
    >
      <ClimateDial
        value={target}
        min={targetMin}
        max={targetMax}
        accent={accent}
        pending={pending || loading}
        loading={loading}
        onDecrease={() => nudgeTarget(-1)}
        onIncrease={() => nudgeTarget(1)}
      />

      <div className="andre-heatpump-temps-line">
        {loading ? (
          <Skeleton className="andre-skeleton--line" />
        ) : (
          <>
            Inne {formatTemp(indoor)} · Ute {formatTemp(outdoor)}
          </>
        )}
      </div>

      <div className="andre-heatpump-modes" role="group" aria-label="Modus">
        {modes.map((modeId) => {
          const meta = MODE_META[modeId];
          if (!meta) return null;
          return (
            <button
              key={modeId}
              type="button"
              className={classNames(
                "andre-heatpump-mode",
                `andre-heatpump-mode--${meta.accent}`,
                { "andre-heatpump-mode--active": on && mode === modeId }
              )}
              aria-pressed={on && mode === modeId}
              disabled={pending || loading}
              onClick={() => setMode(modeId)}
            >
              {modeId === "heating" ? <sl-icon name="fire" /> : null}
              {meta.label}
            </button>
          );
        })}
        <button
          type="button"
          className={classNames("andre-heatpump-mode", {
            "andre-heatpump-mode--active": !on && !loading,
          })}
          aria-pressed={!on && !loading}
          disabled={pending || loading}
          onClick={() => {
            if (on) togglePower();
          }}
        >
          Av
        </button>
      </div>

      <div className="andre-heatpump-fanrow">
        <FanArc fanMode={fanMode} fanSpeed={fanSpeed} accent={accent} />
        <div className="andre-heatpump-fan-actions">
          <button
            type="button"
            className={classNames("andre-heatpump-chip", {
              "andre-heatpump-chip--active": fanMode === "auto",
            })}
            aria-pressed={fanMode === "auto"}
            disabled={pending || loading}
            onClick={() => setFanMode("auto")}
          >
            Auto
          </button>
          <button
            type="button"
            className={classNames("andre-heatpump-powerful", {
              "andre-heatpump-powerful--on": powerful,
            })}
            aria-pressed={powerful}
            disabled={pending || loading}
            onClick={togglePowerful}
          >
            Powerful
          </button>
        </div>
      </div>

      <div className="andre-heatpump-status">
        {loading ? (
          <Skeleton className="andre-skeleton--line" />
        ) : (
          <>
            {status}
            {typeof target === "number" ? ` · ${Math.round(target)}° mål` : ""}
          </>
        )}
      </div>
    </section>
  );
};
