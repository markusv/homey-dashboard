import React from "react";
import classNames from "classnames";
import { formatTrackDuration } from "../helpers/formatTrackDuration";
import { isTrackNowPlaying } from "../helpers/isTrackNowPlaying";

export const PlaylistTrackList = ({
  tracks,
  nowPlaying,
  pending = false,
  onPlayTrack,
}) => (
  <ol className="andre-playlist-tracks">
    {tracks.map((track, index) => {
      const playing = isTrackNowPlaying(track, nowPlaying);
      return (
        <li key={track.queueItemId || track.uri || track.id}>
          <button
            type="button"
            className={classNames("andre-playlist-track", {
              "andre-playlist-track--playing": playing,
            })}
            disabled={pending}
            onClick={() => onPlayTrack(track, index)}
          >
            <span className="andre-playlist-track-index">
              {playing ? "♪" : index + 1}
            </span>
            {track.image ? (
              <img
                className="andre-playlist-track-art"
                src={track.image}
                alt=""
                width="48"
                height="48"
              />
            ) : (
              <span className="andre-playlist-track-art" aria-hidden="true" />
            )}
            <span className="andre-playlist-track-copy">
              <span className="andre-playlist-track-name">{track.name}</span>
              {track.artist ? (
                <span className="andre-playlist-track-artist">
                  {track.artist}
                </span>
              ) : null}
            </span>
            <span className="andre-playlist-track-duration">
              {formatTrackDuration(track.duration)}
            </span>
          </button>
        </li>
      );
    })}
  </ol>
);
