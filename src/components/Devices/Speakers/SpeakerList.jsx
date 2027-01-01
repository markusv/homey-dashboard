import React, { useEffect, useState, ViewTransition } from "react";
import { getSpeakerAlbumArtUrl, getSpeakerShareName } from "./Speakers.helpers";
import { useMusicSpeaker } from "./hooks/useMusicSpeakers";
import "./speakers.css";

const SpeakerRow = ({
  deviceId,
  speaker,
  fallbackName,
  onSelect,
  shareDeviceId,
  shareCoverUrl,
}) => {
  const live = useMusicSpeaker(deviceId) || speaker;
  const [coverFailed, setCoverFailed] = useState(false);
  const name = live?.name || fallbackName || "Høyttaler";
  const trackName = typeof live?.track === "string" ? live.track.trim() : "";
  const artistName = typeof live?.artist === "string" ? live.artist.trim() : "";
  const isPlaying = live?.playing === true;
  const nowPlaying = trackName
    ? artistName
      ? `${trackName} — ${artistName}`
      : trackName
    : "Ingen avspilling";
  const shareThisRow = shareDeviceId === deviceId;
  const coverUrl =
    getSpeakerAlbumArtUrl(live) || (shareThisRow ? shareCoverUrl : null);
  const showArt =
    Boolean(coverUrl) &&
    !coverFailed &&
    (Boolean(trackName) || (shareThisRow && Boolean(shareCoverUrl)));
  const artShareName = shareThisRow
    ? getSpeakerShareName("art", deviceId)
    : undefined;
  const nameShareName = shareThisRow
    ? getSpeakerShareName("name", deviceId)
    : undefined;

  useEffect(() => {
    setCoverFailed(false);
  }, [coverUrl, trackName]);

  const art = showArt ? (
    <img
      className="speaker-row-art"
      src={coverUrl}
      alt=""
      onError={() => setCoverFailed(true)}
    />
  ) : (
    <span className="speaker-row-art-empty" aria-hidden>
      <sl-icon name="music-note-beamed" />
    </span>
  );
  const speakerName = <span className="speaker-row-name">{name}</span>;
  const sharedName = nameShareName ? (
    <ViewTransition
      name={nameShareName}
      share="speaker-share-name"
      enter="none"
      default="none"
    >
      {speakerName}
    </ViewTransition>
  ) : (
    speakerName
  );

  return (
    <button
      type="button"
      className={`speaker-row${trackName ? "" : " speaker-row--idle"}`}
      onClick={() => onSelect(deviceId, showArt ? coverUrl : null)}
    >
      {showArt ? (
        <>
          <span
            className="speaker-row-bleed"
            style={{ backgroundImage: `url(${coverUrl})` }}
            aria-hidden
          />
          <span className="speaker-row-shade" aria-hidden />
        </>
      ) : null}
      {artShareName ? (
        <ViewTransition
          name={artShareName}
          share="speaker-share-art"
          enter="none"
          default="none"
        >
          {art}
        </ViewTransition>
      ) : (
        art
      )}
      <span className="speaker-row-text">
        {sharedName}
        <span className="speaker-row-track">{nowPlaying}</span>
      </span>
      {isPlaying ? (
        <span className="speaker-row-live" aria-hidden>
          <span />
          <span />
          <span />
        </span>
      ) : null}
    </button>
  );
};

export const SpeakerList = ({
  speakers,
  onSelect,
  shareDeviceId,
  shareCoverUrl,
}) => {
  if (!speakers.length) {
    return <div className="speaker-list-empty">Ingen høyttalere funnet</div>;
  }

  return (
    <div className="speaker-list">
      {speakers.map((speaker) => (
        <SpeakerRow
          key={speaker.id}
          deviceId={speaker.id}
          speaker={speaker}
          fallbackName={speaker.name}
          onSelect={onSelect}
          shareDeviceId={shareDeviceId}
          shareCoverUrl={shareCoverUrl}
        />
      ))}
    </div>
  );
};
