import { SPEAKER_LIST_ORDER, SPEAKERS_VIEW } from "./Speakers.constants";

export const getMusicSpeakers = (speakers) => {
  const list = Array.isArray(speakers) ? speakers : [];
  return [...list].sort(
    (a, b) =>
      SPEAKER_LIST_ORDER.indexOf(a.id) - SPEAKER_LIST_ORDER.indexOf(b.id)
  );
};

export const getSpeakerShareName = (part, deviceId) =>
  deviceId
    ? `speaker-${part}-${String(deviceId).replace(/[^a-zA-Z0-9_-]/g, "-")}`
    : undefined;

export const getSpeakersHeaderTitle = ({ view, selectedName }) => {
  if (view === SPEAKERS_VIEW.LIBRARY) {
    return "Favoritter";
  }
  if (view === SPEAKERS_VIEW.PLAYER) {
    return selectedName || "Høyttaler";
  }
  return "Høyttalere";
};

export const getSpeakerAlbumArtUrl = (speaker) => {
  const track = typeof speaker?.track === "string" ? speaker.track.trim() : "";
  if (!track || !speaker?.imageUrl) return null;
  return speaker.imageUrl;
};
