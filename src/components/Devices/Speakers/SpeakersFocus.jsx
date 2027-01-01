import React, {
  addTransitionType,
  startTransition,
  useEffect,
  useState,
  ViewTransition,
} from "react";
import { flushSync } from "react-dom";
import { FocusedElement } from "../../Focus/FocusedElement/FocusedElement";
import { SonosFocus } from "../Sonos/SonosFocus";
import { SPEAKERS_TRANSITION, SPEAKERS_VIEW } from "./Speakers.constants";
import {
  getMusicSpeakers,
  getSpeakerAlbumArtUrl,
  getSpeakerShareName,
  getSpeakersHeaderTitle,
} from "./Speakers.helpers";
import { SpeakerList } from "./SpeakerList";
import { MusicAssistantFavorites } from "./MusicAssistantFavorites";
import { prefetchMusicAssistantFavorites } from "./hooks/useGetMusicAssistantFavorites";
import { useMusicSpeakers } from "./hooks/useMusicSpeakers";
import "./speakers.css";

const speakersViewTransition = {
  enter: {
    [SPEAKERS_TRANSITION.FORWARD]: "speakers-enter-forward",
    [SPEAKERS_TRANSITION.BACK]: "speakers-enter-back",
  },
  exit: {
    [SPEAKERS_TRANSITION.FORWARD]: "speakers-exit-forward",
    [SPEAKERS_TRANSITION.BACK]: "speakers-exit-back",
  },
};

const SpeakersPane = ({ children }) => (
  <ViewTransition {...speakersViewTransition} default="none" update="none">
    <div className="speakers-view">{children}</div>
  </ViewTransition>
);

export const SpeakersFocus = ({ close, initialDeviceId }) => {
  const speakers = getMusicSpeakers(useMusicSpeakers());
  const [view, setView] = useState(
    initialDeviceId ? SPEAKERS_VIEW.PLAYER : SPEAKERS_VIEW.LIST
  );
  const [selectedId, setSelectedId] = useState(initialDeviceId);
  const [clickedCoverUrl, setClickedCoverUrl] = useState();
  const [playerBackgroundUrl, setPlayerBackgroundUrl] = useState();

  useEffect(() => {
    prefetchMusicAssistantFavorites();
  }, []);

  const selected = speakers.find((speaker) => speaker.id === selectedId);
  const selectedName = selected?.name || "Høyttaler";
  const selectedCover =
    clickedCoverUrl === null
      ? undefined
      : clickedCoverUrl || getSpeakerAlbumArtUrl(selected);
  const title = getSpeakersHeaderTitle({
    view,
    selectedName,
  });

  const navigate = (nextView, type, nextId, coverUrl) => {
    if (nextId !== undefined) {
      flushSync(() => {
        setSelectedId(nextId);
        if (coverUrl !== undefined) setClickedCoverUrl(coverUrl);
      });
    }
    startTransition(() => {
      addTransitionType(type);
      setView(nextView);
    });
  };

  const onBackClick =
    view === SPEAKERS_VIEW.LIST
      ? undefined
      : () =>
          navigate(
            view === SPEAKERS_VIEW.LIBRARY
              ? SPEAKERS_VIEW.PLAYER
              : SPEAKERS_VIEW.LIST,
            SPEAKERS_TRANSITION.BACK
          );

  return (
    <FocusedElement
      title={title}
      titleTransitionName={
        view === SPEAKERS_VIEW.PLAYER
          ? getSpeakerShareName("name", selectedId)
          : undefined
      }
      onCloseClick={close}
      onBackClick={onBackClick}
      backgroundImageUrl={
        view === SPEAKERS_VIEW.PLAYER
          ? playerBackgroundUrl || selectedCover
          : undefined
      }
    >
      <div className="speakers-stage">
        <div
          className={
            view === SPEAKERS_VIEW.LIST
              ? "speakers-layer"
              : "speakers-layer speakers-layer--parked"
          }
          inert={view !== SPEAKERS_VIEW.LIST}
          aria-hidden={view !== SPEAKERS_VIEW.LIST}
        >
          <SpeakersPane>
            <SpeakerList
              speakers={speakers}
              shareDeviceId={
                view === SPEAKERS_VIEW.LIST ? selectedId : undefined
              }
              shareCoverUrl={clickedCoverUrl}
              onSelect={(deviceId, coverUrl) =>
                navigate(
                  SPEAKERS_VIEW.PLAYER,
                  SPEAKERS_TRANSITION.FORWARD,
                  deviceId,
                  coverUrl
                )
              }
            />
          </SpeakersPane>
        </div>
        {view === SPEAKERS_VIEW.PLAYER && selectedId ? (
          <SpeakersPane>
            <SonosFocus
              overlay
              deviceId={selectedId}
              initialCoverUrl={selectedCover}
              artTransitionName={getSpeakerShareName("art", selectedId)}
              onBackgroundUrlChange={setPlayerBackgroundUrl}
              onShowLibrary={() =>
                navigate(SPEAKERS_VIEW.LIBRARY, SPEAKERS_TRANSITION.FORWARD)
              }
            />
          </SpeakersPane>
        ) : null}
        {view === SPEAKERS_VIEW.LIBRARY && selectedId ? (
          <SpeakersPane>
            <MusicAssistantFavorites
              deviceId={selectedId}
              onPlaylistClick={() =>
                navigate(SPEAKERS_VIEW.PLAYER, SPEAKERS_TRANSITION.BACK)
              }
            />
          </SpeakersPane>
        ) : null}
      </div>
    </FocusedElement>
  );
};
