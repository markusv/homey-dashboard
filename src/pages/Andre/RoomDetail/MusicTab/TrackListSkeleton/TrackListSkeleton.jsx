import React from "react";
import { Skeleton } from "../../../common/Skeleton/Skeleton";

const DEFAULT_ROW_COUNT = 6;

export const TrackListSkeleton = ({ rowCount = DEFAULT_ROW_COUNT }) => (
  <ol
    className="andre-playlist-tracks"
    aria-busy="true"
    aria-label="Laster sanger"
  >
    {Array.from({ length: rowCount }, (_, index) => (
      <li key={index}>
        <div className="andre-playlist-track andre-playlist-track--skeleton">
          <Skeleton className="andre-skeleton--track-index" />
          <Skeleton className="andre-skeleton--track-art" />
          <span className="andre-playlist-track-copy">
            <Skeleton className="andre-skeleton--track-name" />
            <Skeleton className="andre-skeleton--track-artist" />
          </span>
          <Skeleton className="andre-skeleton--track-duration" />
        </div>
      </li>
    ))}
  </ol>
);
