import React, {
  addTransitionType,
  startTransition,
  useEffect,
  useMemo,
  useState,
  ViewTransition,
} from "react";
import classNames from "classnames";
import { SonosFocus } from "../../../../components/Devices/Sonos/SonosFocus";
import { MusicAssistantFavorites } from "../../../../components/Devices/Speakers/MusicAssistantFavorites";
import { getSpeakerAlbumArtUrl } from "../../../../components/Devices/Speakers/Speakers.helpers";
import {
  playMusicAssistantFavorite,
  prefetchMusicAssistantFavorites,
} from "../../../../components/Devices/Speakers/hooks/useGetMusicAssistantFavorites";
import {
  useMusicSpeaker,
  useMusicSpeakersReady,
} from "../../../../components/Devices/Speakers/hooks/useMusicSpeakers";
import { useActionLock } from "../../hooks/useActionLock";
import { getMusicStartView } from "./helpers/getMusicStartView";
import { isPlaylistFavorite } from "./helpers/isPlaylistFavorite";
import { MUSIC_TRANSITION, MUSIC_VIEW } from "./MusicTab.constants";
import { PlaylistDetail } from "./PlaylistDetail/PlaylistDetail";
import { SpeakerQueue } from "./SpeakerQueue/SpeakerQueue";
import { playSpeakerQueueTrack } from "./hooks/useSpeakerQueue";
import { MusicTabSkeleton } from "./MusicTabSkeleton/MusicTabSkeleton";
import "../../../../components/Devices/Sonos/sonos.css";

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

const MiniPlayer = ({ speaker, onOpen }) => {
  const trackName =
    typeof speaker?.track === "string" ? speaker.track.trim() : "";
  const artist = speaker?.artist;
  const coverUrl = getSpeakerAlbumArtUrl(speaker);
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

export const MusicTab = ({
  deviceId,
  speaker: speakerHint,
  onPlayerArtChange,
  onPlayerLayoutChange,
}) => {
  const liveSpeaker = useMusicSpeaker(deviceId);
  const speaker = liveSpeaker || speakerHint;
  const speakersReady = useMusicSpeakersReady();
  const [view, setView] = useState();
  const [playlist, setPlaylist] = useState();
  const [playError, setPlayError] = useState();
  const [run, pending] = useActionLock();

  const trackName =
    typeof speaker?.track === "string" ? speaker.track.trim() : "";
  const artist = speaker?.artist;
  const isPlaying = speaker?.playing === true;
  const nowPlaying = useMemo(
    () => ({ trackName, artist }),
    [trackName, artist]
  );
  const startView = getMusicStartView({ trackName, isPlaying });
  const activeView = view || (speaker ? startView : undefined);

  useEffect(() => {
    prefetchMusicAssistantFavorites();
  }, []);

  useEffect(() => {
    if (!onPlayerArtChange) return undefined;
    if (activeView !== MUSIC_VIEW.PLAYER) {
      onPlayerArtChange(undefined);
    }
    return undefined;
  }, [activeView, onPlayerArtChange]);

  useEffect(() => {
    onPlayerLayoutChange?.(activeView === MUSIC_VIEW.PLAYER);
    return () => onPlayerLayoutChange?.(false);
  }, [activeView, onPlayerLayoutChange]);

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

  const playPlaylist = (shuffle, startItem) =>
    run(async () => {
      if (!playlist) return;
      setPlayError(undefined);
      try {
        await playMusicAssistantFavorite(
          deviceId,
          playlist,
          shuffle,
          startItem
        );
        navigate(MUSIC_VIEW.PLAYER, MUSIC_TRANSITION.BACK);
      } catch (caught) {
        setPlayError(String(caught?.message || "Kunne ikke starte avspilling"));
      }
    });

  const playListedTrack = (track, activePlaylist) =>
    run(async () => {
      setPlayError(undefined);
      try {
        if (activePlaylist?.uri && track?.uri) {
          await playMusicAssistantFavorite(
            deviceId,
            activePlaylist,
            undefined,
            track.uri
          );
          return;
        }
        if (track?.queueItemId || typeof track?.index === "number") {
          await playSpeakerQueueTrack(deviceId, track);
          return;
        }
        await playMusicAssistantFavorite(deviceId, track);
      } catch (caught) {
        setPlayError(String(caught?.message || "Kunne ikke starte sangen"));
      }
    });

  if (!deviceId) return null;

  if (!speakersReady || !speaker || !activeView) {
    const hintTrack =
      typeof speakerHint?.track === "string" ? speakerHint.track.trim() : "";
    return (
      <MusicTabSkeleton
        player={Boolean(hintTrack) || speakerHint?.playing === true}
      />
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
              embedded
              title={speaker.name}
              onBackgroundUrlChange={onPlayerArtChange}
            />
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
          </div>
        </MusicPane>
      )}

      {activeView === MUSIC_VIEW.FAVORITES && (
        <MusicPane view={MUSIC_VIEW.FAVORITES}>
          <MiniPlayer
            speaker={speaker}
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
            speaker={speaker}
            onOpen={() => navigate(MUSIC_VIEW.PLAYER, MUSIC_TRANSITION.BACK)}
          />
          <PlaylistDetail
            playlist={playlist}
            nowPlaying={nowPlaying}
            pending={pending}
            onPlayPlaylist={() => playPlaylist(false)}
            onShufflePlaylist={() => playPlaylist(true)}
            onPlayTrack={(track) => playPlaylist(false, track?.uri)}
          />
        </MusicPane>
      )}
    </div>
  );
};
