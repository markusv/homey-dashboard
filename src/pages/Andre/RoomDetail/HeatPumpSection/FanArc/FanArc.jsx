import React from "react";

const SPEEDS = [1, 2, 3, 4, 5];

const polar = (cx, cy, radius, angle) => {
  const radians = ((angle - 180) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians),
  };
};

export const FanArc = ({ fanMode, fanSpeed, accent }) => {
  const activeSpeed =
    fanMode === "fixed" && fanSpeed != null ? Number(fanSpeed) : 0;
  const auto = fanMode === "auto";
  const label = auto
    ? "Vifte auto"
    : fanMode === "quiet"
      ? "Vifte stille"
      : activeSpeed
        ? `Vifte ${activeSpeed}`
        : "Vifte";

  return (
    <div
      className="andre-fan-arc"
      style={{ "--andre-fan-accent": accent }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 180 96">
        <path className="andre-fan-arc-track" d="M22 82 A68 68 0 0 1 158 82" />
        <path
          className="andre-fan-arc-fill"
          d="M22 82 A68 68 0 0 1 158 82"
          style={{
            strokeDasharray: auto
              ? "214 214"
              : `${Math.max(activeSpeed, 0) * 42.8} 214`,
          }}
        />
        {SPEEDS.map((speed, index) => {
          const point = polar(90, 82, 68, 18 + index * 36);
          const on = auto || speed <= activeSpeed;
          return (
            <circle
              key={speed}
              className={
                on
                  ? "andre-fan-arc-dot andre-fan-arc-dot--on"
                  : "andre-fan-arc-dot"
              }
              cx={point.x}
              cy={point.y}
              r="6.5"
            />
          );
        })}
      </svg>
      <div className="andre-fan-arc-label">{label}</div>
    </div>
  );
};
