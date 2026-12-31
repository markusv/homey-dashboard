import React, { Suspense, useEffect, useState } from "react";
import "../Sonos/sonos.css";
import "./speakers.css";
import { FavoritesSkeleton } from "../Sonos/FavoritesSkeleton";
import {
  loadLiveMusicAssistantFavorites,
  playMusicAssistantFavorite,
  useGetMusicAssistantFavorites,
} from "./hooks/useGetMusicAssistantFavorites";

const MusicAssistantFavoritesList = ({
  deviceId,
  onPlaylistClick,
  onItemClick,
}) => {
  const initial = useGetMusicAssistantFavorites();
  const [result, setResult] = useState(initial);
  const [playError, setPlayError] = useState();

  useEffect(() => {
    setResult(initial);
    if (!initial.error) return undefined;
    let cancelled = false;
    loadLiveMusicAssistantFavorites().then((next) => {
      if (!cancelled) setResult(next);
    });
    return () => {
      cancelled = true;
    };
  }, [initial]);

  const onClick = async (item) => {
    if (onItemClick) {
      onItemClick(item);
      return;
    }

    setPlayError(undefined);
    try {
      await playMusicAssistantFavorite(deviceId, item);
      onPlaylistClick?.();
    } catch (caught) {
      setPlayError(String(caught?.message || "Kunne ikke starte avspilling"));
    }
  };

  if (result.error && !result.playlists.length) {
    return <div className="speaker-list-empty">{result.error}</div>;
  }

  if (!result.playlists.length) {
    return <div className="speaker-list-empty">Ingen favoritter funnet</div>;
  }

  return (
    <div className="speaker-library-cached">
      <div
        className={
          playError
            ? "speaker-library-status speaker-library-error"
            : "speaker-library-status"
        }
      >
        {playError || ""}
      </div>
      <div className="sonos-favorites-container">
        {result.playlists.map((playlist) => (
          <div
            key={playlist.uri || playlist.id}
            className="sonos-favorites"
            onClick={() => onClick(playlist)}
          >
            {playlist.image ? (
              <img
                src={playlist.image}
                className="sonos-favorites-image"
                alt=""
                width="100"
                height="100"
              />
            ) : (
              <span className="sonos-favorites-image" aria-hidden />
            )}
            <span className="sonos-favorites-name">{playlist.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MusicAssistantFavorites = (props) => (
  <Suspense fallback={<FavoritesSkeleton />}>
    <MusicAssistantFavoritesList {...props} />
  </Suspense>
);
