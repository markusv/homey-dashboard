const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const artistTokens = (value) =>
  normalize(value)
    .split(/[,/&]| og /)
    .map((part) => part.trim())
    .filter(Boolean);

export const isTrackNowPlaying = (track, nowPlaying = {}) => {
  const trackName = normalize(track?.name);
  const playingName = normalize(nowPlaying.trackName);
  if (!trackName || !playingName || trackName !== playingName) return false;

  const trackArtists = artistTokens(track?.artist);
  const playingArtists = artistTokens(nowPlaying.artist);
  if (!trackArtists.length || !playingArtists.length) return true;

  return trackArtists.some((artist) => playingArtists.includes(artist));
};
