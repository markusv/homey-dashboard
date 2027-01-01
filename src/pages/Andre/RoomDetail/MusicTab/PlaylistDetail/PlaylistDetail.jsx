import React from "react";
import { PlaylistTrackList } from "../PlaylistTrackList/PlaylistTrackList";
import { usePlaylistTracks } from "../hooks/usePlaylistTracks";
import { TrackListSkeleton } from "../TrackListSkeleton/TrackListSkeleton";

export const PlaylistDetail = ({
  playlist,
  nowPlaying,
  pending = false,
  onPlayPlaylist,
  onShufflePlaylist,
  onPlayTrack,
}) => {
  const { tracks, status, error } = usePlaylistTracks(playlist);

  return (
    <div className="andre-playlist-detail">
      <div className="andre-playlist-header andre-glass">
        {playlist?.image ? (
          <img
            className="andre-playlist-cover"
            src={playlist.image}
            alt=""
            width="112"
            height="112"
          />
        ) : (
          <span className="andre-playlist-cover" aria-hidden="true" />
        )}
        <div className="andre-playlist-header-copy">
          <h2 className="andre-playlist-title">{playlist?.name}</h2>
          <p className="andre-playlist-meta">
            Spilleliste
            {tracks.length ? ` · ${tracks.length} sanger` : ""}
          </p>
          <div className="andre-playlist-actions">
            <button
              type="button"
              className="andre-playlist-play"
              disabled={pending}
              onClick={onPlayPlaylist}
            >
              Spill av
            </button>
            <button
              type="button"
              className="andre-playlist-shuffle"
              disabled={pending}
              onClick={onShufflePlaylist}
            >
              Tilfeldig
            </button>
          </div>
        </div>
      </div>

      {status === "loading" && <TrackListSkeleton />}
      {status === "error" && <div className="andre-temp-status">{error}</div>}
      {status === "ready" && !tracks.length && (
        <div className="andre-temp-status">Ingen sanger i spillelisten</div>
      )}

      {tracks.length > 0 && (
        <PlaylistTrackList
          tracks={tracks}
          nowPlaying={nowPlaying}
          pending={pending}
          onPlayTrack={onPlayTrack}
        />
      )}
    </div>
  );
};
