import {
  SPEAKER_KIND,
  SPEAKER_LIST_ORDER,
  SPEAKERS_VIEW,
} from "./Speakers.constants";

export const isMusicSpeaker = (device) => {
  if (!device) return false;
  const caps = device.capabilities || Object.keys(device.capabilitiesObj || {});
  return caps.includes("speaker_playing");
};

export const getSpeakerKind = (device) => {
  const driverId = String(device?.driverId || "").toLowerCase();
  if (driverId.includes("musicassistant")) return SPEAKER_KIND.MUSIC_ASSISTANT;
  return SPEAKER_KIND.OTHER;
};

export const getMusicSpeakers = (devices) => {
  const list = Array.isArray(devices) ? devices : Object.values(devices || {});

  return list
    .filter(
      (device) =>
        isMusicSpeaker(device) && SPEAKER_LIST_ORDER.includes(device.id)
    )
    .sort(
      (a, b) =>
        SPEAKER_LIST_ORDER.indexOf(a.id) - SPEAKER_LIST_ORDER.indexOf(b.id)
    );
};

export const getSpeakerShareName = (part, deviceId) =>
  deviceId ? `speaker-${part}-${deviceId}` : undefined;

const FAVORITE_PLAY_CARDS = {
  playlist: ["play_playlist", "playlist"],
  radio: ["play_radio_station", "station"],
  album: ["play_album", "album"],
  artist: ["play_artist", "artist"],
  track: ["play_track", "track"],
  podcast: ["play_podcast", "podcast"],
  genre: ["play_genre", "genre"],
};

export const getMusicAssistantPlayRequest = (deviceId, item) => {
  const [card, argName] =
    FAVORITE_PLAY_CARDS[item?.mediaType] || FAVORITE_PLAY_CARDS.playlist;

  return {
    id: `homey:device:${deviceId}:${card}`,
    args: {
      [argName]: {
        id: item?.id,
        name: item?.name,
        uri: item?.uri,
        description: item?.description || "library",
      },
    },
  };
};

export const getSpeakersHeaderTitle = ({ view, selectedName }) => {
  if (view === SPEAKERS_VIEW.LIBRARY) {
    return "Favoritter";
  }
  if (view === SPEAKERS_VIEW.PLAYER) {
    return selectedName || "Høyttaler";
  }
  return "Høyttalere";
};
