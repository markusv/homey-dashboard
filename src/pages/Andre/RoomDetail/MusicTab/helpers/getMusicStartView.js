import { MUSIC_VIEW } from "../MusicTab.constants";

export const getMusicStartView = ({ trackName, isPlaying } = {}) => {
  const hasTrack = typeof trackName === "string" && trackName.trim().length > 0;
  if (hasTrack || isPlaying === true) return MUSIC_VIEW.PLAYER;
  return MUSIC_VIEW.FAVORITES;
};
