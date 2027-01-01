const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const trackNames = (tracks) =>
  (Array.isArray(tracks) ? tracks : [])
    .map((track) => normalize(track?.name))
    .filter(Boolean);

export const pickQueuePlaylist = ({
  queueTracks,
  currentTrackName,
  playlists,
} = {}) => {
  const queueNames = trackNames(queueTracks);
  if (!queueNames.length) return undefined;

  const current = normalize(currentTrackName);
  let best;

  for (const candidate of Array.isArray(playlists) ? playlists : []) {
    const names = new Set(trackNames(candidate?.tracks));
    if (names.size < 3) continue;

    const overlap = queueNames.filter((name) => names.has(name)).length;
    const coverage = overlap / names.size;
    const currentMatch = Boolean(current && names.has(current));
    if (coverage < 0.7 || overlap < 3) continue;
    if (!currentMatch && coverage < 0.9) continue;

    if (
      !best ||
      overlap > best.overlap ||
      (overlap === best.overlap && coverage > best.coverage)
    ) {
      best = { playlist: candidate.playlist, overlap, coverage };
    }
  }

  return best?.playlist;
};
