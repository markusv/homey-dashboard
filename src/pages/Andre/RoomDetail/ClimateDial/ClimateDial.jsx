import React from "react";
import classNames from "classnames";
import { Skeleton } from "../../common/Skeleton/Skeleton";

const RADIUS = 78;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 0.18;

export const ClimateDial = ({
  value,
  min,
  max,
  accent = "var(--andre-room-accent, #a78bfa)",
  caption = "Settpunkt",
  pending = false,
  loading = false,
  onDecrease,
  onIncrease,
}) => {
  const span = Math.max(max - min, 1);
  const percent =
    typeof value === "number"
      ? Math.min(100, Math.max(0, ((value - min) / span) * 100))
      : 0;
  const usable = CIRCUMFERENCE * (1 - GAP);
  const filled = usable * (percent / 100);

  return (
    <div
      className={classNames("andre-climate-dial", {
        "andre-climate-dial--pending": pending,
      })}
    >
      <button
        type="button"
        className="andre-climate-dial-step"
        aria-label="Senk temperatur"
        disabled={pending}
        onClick={onDecrease}
      >
        −
      </button>
      <div
        className="andre-climate-dial-ring"
        style={{ "--andre-dial-accent": accent }}
      >
        <svg
          className="andre-climate-dial-svg"
          viewBox="0 0 196 196"
          aria-hidden="true"
        >
          <circle
            className="andre-climate-dial-track"
            cx="98"
            cy="98"
            r={RADIUS}
            strokeDasharray={`${usable} ${CIRCUMFERENCE}`}
          />
          {filled > 0 ? (
            <circle
              className="andre-climate-dial-fill"
              cx="98"
              cy="98"
              r={RADIUS}
              strokeDasharray={`${filled} ${CIRCUMFERENCE}`}
            />
          ) : null}
        </svg>
        <div className="andre-climate-dial-value">
          {loading ? (
            <Skeleton className="andre-skeleton--dial-value" />
          ) : typeof value === "number" ? (
            `${value.toFixed(1)}°`
          ) : (
            "–"
          )}
        </div>
        <div className="andre-climate-dial-caption">{caption}</div>
      </div>
      <button
        type="button"
        className="andre-climate-dial-step"
        aria-label="Øk temperatur"
        disabled={pending}
        onClick={onIncrease}
      >
        +
      </button>
    </div>
  );
};
