import { useEffect, useState } from "react";

export const fetchPlaylistTracks = async ({ id, provider }) => {
  const params = new URLSearchParams({
    id,
    provider: provider || "library",
  });
  const response = await fetch(`/api/read/music/playlist-tracks?${params}`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || "Kunne ikke hente spillelisten");
  }
  return Array.isArray(body.tracks) ? body.tracks : [];
};

export const usePlaylistTracks = (playlist) => {
  const [tracks, setTracks] = useState([]);
  const [status, setStatus] = useState(playlist ? "loading" : "idle");
  const [error, setError] = useState();

  useEffect(() => {
    if (!playlist?.id) {
      setTracks([]);
      setStatus("idle");
      setError(undefined);
      return undefined;
    }

    let cancelled = false;
    setStatus("loading");
    setError(undefined);

    fetchPlaylistTracks({
      id: playlist.id,
      provider: playlist.description,
    })
      .then((nextTracks) => {
        if (cancelled) return;
        setTracks(nextTracks);
        setStatus("ready");
      })
      .catch((caught) => {
        if (cancelled) return;
        setTracks([]);
        setStatus("error");
        setError(String(caught?.message || "Kunne ikke hente spillelisten"));
      });

    return () => {
      cancelled = true;
    };
  }, [playlist?.id, playlist?.description]);

  return { tracks, status, error };
};
