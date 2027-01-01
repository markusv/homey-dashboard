import { useEffect, useState } from "react";

export const fetchSpeakerQueue = async (deviceId) => {
  const params = new URLSearchParams({ deviceId });
  const response = await fetch(`/api/read/music/queue?${params}`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || "Kunne ikke hente spillelisten");
  }
  return {
    tracks: Array.isArray(body.tracks) ? body.tracks : [],
    playlist: body.playlist || null,
    listKind: body.listKind === "playlist" ? "playlist" : "queue",
  };
};

export const playSpeakerQueueTrack = async (deviceId, track) => {
  const params = new URLSearchParams({ deviceId });
  if (track?.queueItemId) {
    params.set("queueItemId", track.queueItemId);
  } else if (typeof track?.index === "number") {
    params.set("index", String(track.index));
  } else {
    throw new Error("Kunne ikke starte sangen");
  }
  const response = await fetch(`/api/music/queue/play?${params}`, {
    method: "POST",
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || "Kunne ikke starte sangen");
  }
};

export const useSpeakerQueue = (deviceId, trackName) => {
  const [tracks, setTracks] = useState([]);
  const [playlist, setPlaylist] = useState(null);
  const [listKind, setListKind] = useState("queue");
  const [status, setStatus] = useState(deviceId ? "loading" : "idle");
  const [error, setError] = useState();

  useEffect(() => {
    if (!deviceId) {
      setTracks([]);
      setPlaylist(null);
      setListKind("queue");
      setStatus("idle");
      setError(undefined);
      return undefined;
    }

    let cancelled = false;
    setStatus((current) => (current === "ready" ? current : "loading"));
    setError(undefined);

    fetchSpeakerQueue(deviceId)
      .then((playback) => {
        if (cancelled) return;
        setTracks(playback.tracks);
        setPlaylist(playback.playlist);
        setListKind(playback.listKind);
        setStatus("ready");
      })
      .catch((caught) => {
        if (cancelled) return;
        setTracks([]);
        setPlaylist(null);
        setListKind("queue");
        setStatus("error");
        setError(String(caught?.message || "Kunne ikke hente spillelisten"));
      });

    return () => {
      cancelled = true;
    };
  }, [deviceId, trackName]);

  return { tracks, playlist, listKind, status, error };
};
