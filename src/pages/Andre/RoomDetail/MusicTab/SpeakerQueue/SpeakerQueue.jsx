import React from "react";
import { PlaylistTrackList } from "../PlaylistTrackList/PlaylistTrackList";
import { useSpeakerQueue } from "../hooks/useSpeakerQueue";

export const SpeakerQueue = ({
  deviceId,
  nowPlaying,
  pending = false,
  onPlayTrack,
}) => {
  const { tracks, playlist, status, error } = useSpeakerQueue(
    deviceId,
    nowPlaying?.trackName
  );

  if (status === "loading" && !tracks.length) {
    return <div className="andre-temp-status">Laster sanger…</div>;
  }

  if (status === "error") {
    return <div className="andre-temp-status">{error}</div>;
  }

  if (!tracks.length) return null;

  return (
    <section className="andre-section andre-music-queue">
      <h2 className="andre-section-title">{playlist?.name || "Spilleliste"}</h2>
      <PlaylistTrackList
        tracks={tracks}
        nowPlaying={nowPlaying}
        pending={pending}
        onPlayTrack={(track) => onPlayTrack(track, playlist)}
      />
    </section>
  );
};
