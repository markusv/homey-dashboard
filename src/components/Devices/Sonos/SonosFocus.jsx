import React, { useEffect, useRef, useState, ViewTransition } from "react";
import { FocusedElement } from "../../Focus/FocusedElement/FocusedElement";
import { useVolume } from "./hooks/useVolume";
import DefaultAlbumArt from "./assets/default_album_art.png";
import { RepeatIcon } from "./assets/RepeatIcon";
import { ShuffleIcon } from "./assets/ShuffleIcon";
import { getNextRepeatMode } from "./helpers/getNextRepeatMode";
import { getTransportControls } from "./helpers/getTransportControls";
import { REPEAT_MODE } from "./SonosFocus.constants";
import {
  sendMusicSpeakerCommand,
  useMusicSpeaker,
} from "../Speakers/hooks/useMusicSpeakers";
import { getSpeakerAlbumArtUrl } from "../Speakers/Speakers.helpers";
import { KITCHEN_SPEAKER_ID } from "../Speakers/Speakers.constants";
import "./sonos.css";

export const SonosFocus = ({
  close,
  deviceId = KITCHEN_SPEAKER_ID,
  title = "Høyttaler",
  sectionTitle,
  embedded = false,
  overlay = false,
  onBackClick,
  onShowLibrary,
  artTransitionName,
  onBackgroundUrlChange,
  initialCoverUrl,
}) => {
  const speaker = useMusicSpeaker(deviceId);
  const [coverFailed, setCoverFailed] = useState(false);
  const artist = speaker?.artist;
  const trackName =
    typeof speaker?.track === "string" ? speaker.track.trim() : "";
  const isShuffle = Boolean(speaker?.shuffle);
  const repeatMode = speaker?.repeatMode || REPEAT_MODE.OFF;
  const isRepeat = repeatMode !== REPEAT_MODE.OFF;
  const transport = getTransportControls(speaker);
  const { isPlaying } = transport;
  const showLibraryButton = Boolean(onShowLibrary);
  const imageRef = useRef();
  const containerRef = useRef();
  const imageUrl = getSpeakerAlbumArtUrl(speaker);
  const [volume, , onSliderChange] = useVolume(speaker);

  const runCommand = (action, value) => {
    if (!speaker?.id) return;
    sendMusicSpeakerCommand(speaker.id, action, value).catch(() => {});
  };

  const hasNowPlaying = Boolean(trackName) || isPlaying === true;
  const waitingForDevice = !speaker && Boolean(initialCoverUrl);
  const displayedArt =
    imageUrl || (waitingForDevice ? initialCoverUrl : undefined);
  const coverUrl =
    displayedArt && !coverFailed && (hasNowPlaying || waitingForDevice)
      ? displayedArt
      : DefaultAlbumArt;
  const backgroundUrl = coverUrl !== DefaultAlbumArt ? coverUrl : undefined;

  useEffect(() => {
    setCoverFailed(false);
  }, [imageUrl, trackName, isPlaying]);

  useEffect(() => {
    if (!onBackgroundUrlChange) return undefined;
    onBackgroundUrlChange(backgroundUrl);
    return undefined;
  }, [backgroundUrl, onBackgroundUrlChange]);

  const cover = (
    <div className="sonos-playing-image-container">
      <img
        src={coverUrl}
        className="sonos-image"
        alt=""
        ref={imageRef}
        onError={() => {
          if (coverUrl !== DefaultAlbumArt) setCoverFailed(true);
        }}
      />
    </div>
  );

  const content = (
    <div className="sonos-layout">
      <div className="sonos-playing-container">
        {artTransitionName ? (
          <ViewTransition
            name={artTransitionName}
            share="speaker-share-art"
            default="none"
          >
            {cover}
          </ViewTransition>
        ) : (
          cover
        )}
        <div className="sonos-playing-content">
          <div className="sonos-playing-info">
            <div className="sonos-track-name">{trackName}</div>
            <div className="sonos-artist-name">{artist}</div>
          </div>
          <div
            className="sonos-buttons"
            aria-busy={transport.pending || undefined}
          >
            <div className="sonos-buttons-side">
              {transport.showShuffle && (
                <button
                  type="button"
                  className={`sonos-shuffle ${isShuffle ? "sonos-shuffle-on" : ""}`}
                  onClick={() => runCommand("shuffle", !isShuffle)}
                  aria-label="Tilfeldig rekkefølge"
                >
                  <ShuffleIcon
                    className="sonos-shuffle-icon"
                    fill={isShuffle ? "black" : "white"}
                  />
                </button>
              )}
            </div>
            <div className="sonos-buttons-transport">
              {transport.showPrev && (
                <button
                  type="button"
                  className="sonos-prev"
                  aria-label="Forrige"
                  disabled={transport.pending}
                  onClick={() => runCommand("previous")}
                />
              )}
              {isPlaying ? (
                <button
                  type="button"
                  className="sonos-pause"
                  aria-label="Pause"
                  disabled={transport.pending}
                  onClick={() => runCommand("pause")}
                />
              ) : (
                <button
                  type="button"
                  className="sonos-play"
                  aria-label="Spill av"
                  disabled={transport.pending}
                  onClick={() => runCommand("play")}
                />
              )}
              {transport.showNext && (
                <button
                  type="button"
                  className="sonos-next"
                  aria-label="Neste"
                  disabled={transport.pending}
                  onClick={() => runCommand("next")}
                />
              )}
            </div>
            <div className="sonos-buttons-side">
              {showLibraryButton ? (
                <button
                  type="button"
                  className="sonos-favorite-button"
                  aria-label="Favoritter"
                  onClick={onShowLibrary}
                />
              ) : (
                transport.showRepeat && (
                  <button
                    type="button"
                    className={`sonos-repeat ${isRepeat ? "sonos-repeat-on" : ""}`}
                    onClick={() =>
                      runCommand("repeat", getNextRepeatMode(repeatMode))
                    }
                    aria-label={
                      repeatMode === REPEAT_MODE.ONE
                        ? "Gjenta én sang"
                        : repeatMode === REPEAT_MODE.ALL
                          ? "Gjenta alle"
                          : "Gjenta"
                    }
                    aria-pressed={isRepeat}
                  >
                    <RepeatIcon
                      className="sonos-repeat-icon"
                      fill={isRepeat ? "black" : "white"}
                      repeatOne={repeatMode === REPEAT_MODE.ONE}
                    />
                  </button>
                )
              )}
            </div>
          </div>
          <div className="sonos-playing-volume">
            <span className="sonos-volume-down" />
            <input
              className="sonos-playing-volume-slider"
              type="range"
              id="volume"
              name="volume"
              min="0"
              max="100"
              value={volume}
              disabled={transport.pending}
              onChange={onSliderChange}
            />
            <span className="sonos-volume-up" />
          </div>
        </div>
      </div>
    </div>
  );

  if (overlay) {
    return content;
  }

  if (embedded) {
    return (
      <div className="sonos-embedded" ref={containerRef}>
        <div className="sonos-embedded-content">
          {sectionTitle ? (
            <h2 className="andre-section-title sonos-embedded-title">
              {sectionTitle}
            </h2>
          ) : null}
          {content}
        </div>
      </div>
    );
  }

  return (
    <FocusedElement
      title={title}
      onCloseClick={close}
      onBackClick={onBackClick}
      backgroundImageUrl={backgroundUrl}
      ref={containerRef}
    >
      {content}
    </FocusedElement>
  );
};
