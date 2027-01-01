import { useSyncExternalStore } from "react";

let speakers = [];
let started = false;
const listeners = new Set();

const emit = () => {
  listeners.forEach((listener) => listener());
};

const setSpeakers = (next) => {
  speakers = Array.isArray(next) ? next : [];
  emit();
};

const startMusicSpeakers = () => {
  if (started || typeof window === "undefined") return;
  started = true;

  fetch("/api/read/music/speakers")
    .then((response) => response.json())
    .then((body) => setSpeakers(body.speakers))
    .catch(() => {});

  const source = new EventSource("/api/read/music/speakers/events");
  source.onmessage = (event) => {
    try {
      const body = JSON.parse(event.data);
      setSpeakers(body.speakers);
    } catch {
      // Ignore malformed speaker events.
    }
  };
};

const subscribe = (listener) => {
  startMusicSpeakers();
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => speakers;

export const useMusicSpeakers = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

export const useMusicSpeaker = (playerId) => {
  const list = useMusicSpeakers();
  return list.find((speaker) => speaker.id === playerId);
};

export const sendMusicSpeakerCommand = async (playerId, action, value) => {
  const response = await fetch("/api/music/speakers/command", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playerId, action, value }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || "Kunne ikke styre høyttaleren");
  }
};
