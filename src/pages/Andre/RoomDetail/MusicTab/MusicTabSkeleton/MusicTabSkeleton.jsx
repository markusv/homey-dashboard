import React from "react";
import { FavoritesSkeleton } from "../../../../../components/Devices/Sonos/FavoritesSkeleton";
import { Skeleton } from "../../../common/Skeleton/Skeleton";
import { TrackListSkeleton } from "../TrackListSkeleton/TrackListSkeleton";

export const MusicTabSkeleton = ({ player = false }) => {
  if (!player) {
    return (
      <div
        className="andre-music-tab"
        aria-busy="true"
        aria-label="Laster musikk"
      >
        <div className="andre-music-pane">
          <div className="andre-music-idle andre-glass">
            <Skeleton className="andre-skeleton--line" />
            <Skeleton className="andre-skeleton--track-subtitle" />
          </div>
          <section className="andre-section andre-music-favorites">
            <h2 className="andre-section-title">Favoritter</h2>
            <FavoritesSkeleton />
          </section>
        </div>
      </div>
    );
  }

  return (
    <div
      className="andre-music-tab andre-music-tab--player"
      aria-busy="true"
      aria-label="Laster musikk"
    >
      <div className="andre-music-pane">
        <div className="andre-music-player">
          <div className="sonos-embedded andre-music-player-skeleton">
            <div className="sonos-embedded-content">
              <div className="sonos-layout">
                <div className="sonos-playing-container">
                  <Skeleton className="andre-skeleton--album" />
                  <div className="sonos-playing-content">
                    <div className="sonos-playing-info">
                      <Skeleton className="andre-skeleton--track-title" />
                      <Skeleton className="andre-skeleton--track-subtitle" />
                    </div>
                    <div className="andre-music-player-skeleton-controls">
                      <Skeleton className="andre-skeleton--round" />
                      <Skeleton className="andre-skeleton--round andre-skeleton--round-lg" />
                      <Skeleton className="andre-skeleton--round" />
                    </div>
                    <Skeleton className="andre-skeleton--volume" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <Skeleton className="andre-skeleton--favorites-button" />
          <section className="andre-section andre-music-queue">
            <Skeleton className="andre-skeleton--section-title" />
            <TrackListSkeleton />
          </section>
        </div>
      </div>
    </div>
  );
};
