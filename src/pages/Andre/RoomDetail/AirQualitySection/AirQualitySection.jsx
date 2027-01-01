import React from "react";
import classNames from "classnames";

import { AirQualityScore } from "./AirQualityScore/AirQualityScore";
import { Skeleton } from "../../common/Skeleton/Skeleton";

export const AirQualitySection = ({ readings, metrics, overallStatus }) => {
  const tiles = metrics?.length
    ? metrics.map((metric) => {
        const reading = readings?.find(
          (entry) => entry.capability === metric.capability
        );
        return reading || { ...metric, pending: true };
      })
    : readings;

  if (!tiles?.length) return null;

  return (
    <section className="andre-section">
      <div className="andre-air-section-header">
        <h2 className="andre-section-title">Luftkvalitet</h2>
        {overallStatus ? (
          <AirQualityScore status={overallStatus} />
        ) : (
          <Skeleton className="andre-skeleton--air-score" />
        )}
      </div>
      <div className="andre-air-grid">
        {tiles.map((reading) => (
          <article
            key={reading.capability}
            className={classNames("andre-air-tile", {
              [`andre-air-tile--${reading.status}`]: Boolean(reading.status),
            })}
          >
            <div className="andre-air-tile-label">{reading.label}</div>
            <div className="andre-air-tile-value">
              {reading.pending ? (
                <Skeleton className="andre-skeleton--air-value" />
              ) : (
                <>
                  {reading.display}
                  <span className="andre-air-tile-unit">{reading.unit}</span>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
