import React, {
  addTransitionType,
  startTransition,
  useEffect,
  useMemo,
  useState,
  ViewTransition,
} from "react";
import classNames from "classnames";
import { useGetDevice } from "../../../../components/Devices/helpers/useGetDevice";
import { useMakeCapabilityInstance } from "../../../../components/Devices/helpers/useMakeCapabilityInstance";
import { SonosFocus } from "../../../../components/Devices/Sonos/SonosFocus";
import { AudioProSpeakerFocus } from "../../../../components/Devices/AudioProSpeaker/AudioProSpeakerFocus";
import { MusicAssistantFavorites } from "../../../../components/Devices/Speakers/MusicAssistantFavorites";
import { SPEAKER_KIND } from "../../../../components/Devices/Speakers/Speakers.constants";
import { getSpeakerKind } from "../../../../components/Devices/Speakers/Speakers.helpers";
import { getDeviceAlbumArtUrl } from "../../../../components/Devices/Sonos/helpers/getDeviceAlbumArtUrl";
import {
  playMusicAssistantFavorite,
  prefetchMusicAssistantFavorites,
} from "../../../../components/Devices/Speakers/hooks/useGetMusicAssistantFavorites";
import { getHomey } from "../../../../helpers/getHomey";
import { useActionLock } from "../../hooks/useActionLock";
import { getMusicStartView } from "./helpers/getMusicStartView";
import { isPlaylistFavorite } from "./helpers/isPlaylistFavorite";
import { MUSIC_TRANSITION, MUSIC_VIEW } from "./MusicTab.constants";
import { PlaylistDetail } from "./PlaylistDetail/PlaylistDetail";
import { SpeakerQueue } from "./SpeakerQueue/SpeakerQueue";
import { playSpeakerQueueIndex } from "./hooks/useSpeakerQueue";
import "../../../../components/Devices/Sonos/sonos.css";
import "../../../../components/Devices/AudioProSpeaker/audiopro.css";

const musicViewTransition = {
  enter: {
    [MUSIC_TRANSITION.FORWARD]: "andre-music-enter-forward",
    [MUSIC_TRANSITION.BACK]: "andre-music-enter-back",
  },
  exit: {
    [MUSIC_TRANSITION.FORWARD]: "andre-music-exit-forward",
    [MUSIC_TRANSITION.BACK]: "andre-music-exit-back",
  },
};

const MusicPane = ({ view, children }) => (
  <ViewTransition
    key={view}
    {...musicViewTransition}
    default="none"
    update="none"
  >
    <div className="andre-music-pane">{children}</div>
  </ViewTransition>
);

const MiniPlayer = ({ device, onOpen }) => {
  const track = device?.capabilitiesObj?.speaker_track?.value;
  const artist = device?.capabilitiesObj?.speaker_artist?.value;
  const trackName = typeof track === "string" ? track.trim() : "";
  const coverUrl = getDeviceAlbumArtUrl(device, trackName);
  if (!trackName) return null;

  return (
    <button type="button" className="andre-music-mini" onClick={onOpen}>
      {coverUrl ? (
        <img
          className="andre-music-mini-art"
          src={coverUrl}
          alt=""
          width="48"
          height="48"
        />
      ) : (
        <span className="andre-music-mini-art" aria-hidden="true" />
      )}
      <span className="andre-music-mini-copy">
        <span className="andre-music-mini-track">{trackName}</span>
        {artist ? (
          <span className="andre-music-mini-artist">{artist}</span>
        ) : null}
      </span>
      <span className="andre-music-mini-open">Spiller</span>
    </button>
  );
};

export const MusicTab = ({ deviceId, onPlayerArtChange }) => {
  const [device, setDevice] = useGetDevice(deviceId);
  useMakeCapabilityInstance(device, setDevice, "speaker_playing");
  useMakeCapabilityInstance(device, setDevice, "speaker_track");
  useMakeCapabilityInstance(device, setDevice, "speaker_artist");

  const [view, setView] = useState();
  const [playlist, setPlaylist] = useState();
  const [playError, setPlayError] = useState();
  const [run, pending] = useActionLock();

  const track = device?.capabilitiesObj?.speaker_track?.value;
  const artist = device?.capabilitiesObj?.speaker_artist?.value;
  const isPlaying = device?.capabilitiesObj?.speaker_playing?.value === true;
  const trackName = typeof track === "string" ? track.trim() : "";
  const nowPlaying = useMemo(
    () => ({ trackName, artist }),
    [trackName, artist]
  );
  const isCapabilitySpeaker = device?.capabilities?.includes("speaker_playing");
  const hasLibrary = getSpeakerKind(device) === SPEAKER_KIND.MUSIC_ASSISTANT;
  const startView = getMusicStartView({ trackName, isPlaying });
  const activeView = view || (device ? startView : undefined);

  useEffect(() => {
    if (hasLibrary) prefetchMusicAssistantFavorites();
  }, [hasLibrary]);

  useEffect(() => {
    if (!onPlayerArtChange) return undefined;
    if (activeView !== MUSIC_VIEW.PLAYER) {
      onPlayerArtChange(undefined);
    }
    return undefined;
  }, [activeView, onPlayerArtChange]);

  const navigate = (nextView, type) => {
    startTransition(() => {
      addTransitionType(type);
      setView(nextView);
    });
  };

  const playItem = (item) =>
    run(async () => {
      setPlayError(undefined);
      try {
        await playMusicAssistantFavorite(deviceId, item);
        navigate(MUSIC_VIEW.PLAYER, MUSIC_TRANSITION.BACK);
      } catch (caught) {
        setPlayError(String(caught?.message || "Kunne ikke starte avspilling"));
      }
    });

  const playPlaylist = (shuffle) =>
    run(async () => {
      if (!playlist) return;
      setPlayError(undefined);
      try {
        if (shuffle) {
          const homeyApi = await getHomey();
          await homeyApi.devices.setCapabilityValue({
            deviceId,
            capabilityId: "speaker_shuffle",
            value: true,
          });
        }
        await playMusicAssistantFavorite(deviceId, playlist);
        navigate(MUSIC_VIEW.PLAYER, MUSIC_TRANSITION.BACK);
      } catch (caught) {
        setPlayError(String(caught?.message || "Kunne ikke starte avspilling"));
      }
    });

  const playListedTrack = (track) =>
    run(async () => {
      setPlayError(undefined);
      try {
        if (typeof track?.index === "number") {
          await playSpeakerQueueIndex(deviceId, track.index);
          return;
        }
        await playMusicAssistantFavorite(deviceId, track);
      } catch (caught) {
        setPlayError(String(caught?.message || "Kunne ikke starte sangen"));
      }
    });

  if (!deviceId) return null;

  if (!device || !activeView) {
    return <div className="andre-temp-status">Laster høyttaler…</div>;
  }

  if (!isCapabilitySpeaker) {
    return (
      <div className="andre-audiopro">
        <AudioProSpeakerFocus audioProDevice={device} />
      </div>
    );
  }

  return (
    <div
      className={classNames("andre-music-tab", {
        "andre-music-tab--player": activeView === MUSIC_VIEW.PLAYER,
      })}
    >
      {activeView === MUSIC_VIEW.PLAYLIST ||
      (activeView === MUSIC_VIEW.FAVORITES && (trackName || isPlaying)) ? (
        <div className="andre-music-toolbar">
          <button
            type="button"
            className="andre-music-back"
            onClick={() =>
              navigate(
                activeView === MUSIC_VIEW.PLAYLIST
                  ? MUSIC_VIEW.FAVORITES
                  : MUSIC_VIEW.PLAYER,
                MUSIC_TRANSITION.BACK
              )
            }
          >
            {activeView === MUSIC_VIEW.PLAYLIST ? "Favoritter" : "Spiller"}
          </button>
        </div>
      ) : null}

      {playError ? (
        <div className="speaker-library-status speaker-library-error">
          {playError}
        </div>
      ) : null}

      {activeView === MUSIC_VIEW.PLAYER && (
        <MusicPane view={MUSIC_VIEW.PLAYER}>
          <div className="andre-music-player">
            <SonosFocus
              deviceId={deviceId}
              device={device}
              embedded
              title={device.name}
              onBackgroundUrlChange={onPlayerArtChange}
            />
            {hasLibrary ? (
              <>
                <button
                  type="button"
                  className="andre-music-favorites-button"
                  onClick={() =>
                    navigate(MUSIC_VIEW.FAVORITES, MUSIC_TRANSITION.FORWARD)
                  }
                >
                  Favoritter
                </button>
                <SpeakerQueue
                  deviceId={deviceId}
                  nowPlaying={nowPlaying}
                  pending={pending}
                  onPlayTrack={playListedTrack}
                />
              </>
            ) : null}
          </div>
        </MusicPane>
      )}

      {activeView === MUSIC_VIEW.FAVORITES && (
        <MusicPane view={MUSIC_VIEW.FAVORITES}>
          <MiniPlayer
            device={device}
            onOpen={() => navigate(MUSIC_VIEW.PLAYER, MUSIC_TRANSITION.BACK)}
          />
          {!trackName && !isPlaying ? (
            <div className="andre-music-idle andre-glass">
              <strong>Ingenting spiller</strong>
              <span>Velg noe fra favoritter</span>
            </div>
          ) : null}
          <section className="andre-section andre-music-favorites">
            <h2 className="andre-section-title">Favoritter</h2>
            <MusicAssistantFavorites
              deviceId={deviceId}
              onItemClick={(item) => {
                if (isPlaylistFavorite(item)) {
                  setPlaylist(item);
                  navigate(MUSIC_VIEW.PLAYLIST, MUSIC_TRANSITION.FORWARD);
                  return;
                }
                playItem(item);
              }}
            />
          </section>
        </MusicPane>
      )}

      {activeView === MUSIC_VIEW.PLAYLIST && (
        <MusicPane view={MUSIC_VIEW.PLAYLIST}>
          <MiniPlayer
            device={device}
            onOpen={() => navigate(MUSIC_VIEW.PLAYER, MUSIC_TRANSITION.BACK)}
          />
          <PlaylistDetail
            playlist={playlist}
            nowPlaying={nowPlaying}
            pending={pending}
            onPlayPlaylist={() => playPlaylist(false)}
            onShufflePlaylist={() => playPlaylist(true)}
            onPlayTrack={playItem}
          />
        </MusicPane>
      )}
    </div>
  );
};
