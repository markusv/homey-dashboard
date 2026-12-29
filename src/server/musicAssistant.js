const DEFAULT_MUSIC_ASSISTANT_URL = "http://192.168.68.82:8095";
const FAVORITES_TIMEOUT_MS = 10_000;
const CACHE_TTL_MS = 5 * 60 * 1000;

/** Library types Homey can play. Audiobooks stay out: this Homey app has no play card for them. */
const FAVORITE_LIBRARY_COMMANDS = [
  ["music/playlists/library_items", "playlist"],
  ["music/radios/library_items", "radio"],
  ["music/albums/library_items", "album"],
  ["music/artists/library_items", "artist"],
  ["music/tracks/library_items", "track"],
  ["music/podcasts/library_items", "podcast"],
  ["music/genres/library_items", "genre"],
];

let cache = {
  playlists: null,
  fetchedAt: null,
};

let inFlight = null;

export const musicAssistantBaseUrl = (
  url = process.env.MUSIC_ASSISTANT_URL
) => {
  const trimmed = String(url || DEFAULT_MUSIC_ASSISTANT_URL)
    .trim()
    .replace(/\/$/, "");
  return /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
};

export const getFavoritePlaylistImageUrl = (playlist, baseUrl) => {
  const image = playlist?.metadata?.images?.[0];
  if (!image) return undefined;

  const path = typeof image === "string" ? image : image.path;
  if (
    path &&
    /^https?:\/\//i.test(path) &&
    image.remotely_accessible !== false
  ) {
    return path;
  }

  if (image.proxy_id) {
    return `${baseUrl}/imageproxy/${encodeURIComponent(image.proxy_id)}?size=256&fmt=jpeg`;
  }

  return undefined;
};

export const mapFavoritePlaylist = (playlist, baseUrl, mediaType) => {
  if (!playlist?.name) return undefined;

  return {
    id: String(
      playlist.item_id || playlist.id || playlist.uri || playlist.name
    ),
    name: playlist.name,
    uri: playlist.uri,
    mediaType: mediaType || playlist.media_type || "playlist",
    description: playlist.provider || "library",
    image: getFavoritePlaylistImageUrl(playlist, baseUrl),
  };
};

export const mapFavoritePlaylists = (playlists, baseUrl, mediaType) =>
  (Array.isArray(playlists) ? playlists : [])
    .map((playlist) => mapFavoritePlaylist(playlist, baseUrl, mediaType))
    .filter(Boolean);

export const sortFavoritePlaylists = (playlists) =>
  [...(playlists || [])].sort((a, b) =>
    String(a?.name || "").localeCompare(String(b?.name || ""), "nb")
  );

const musicAssistantToken = () => process.env.MUSIC_ASSISTANT_TOKEN || "";

export const fetchFavoritePlaylists = async ({
  fetchImpl = fetch,
  baseUrl = musicAssistantBaseUrl(),
  token = musicAssistantToken(),
} = {}) => {
  if (!token) {
    const error = new Error("Missing MUSIC_ASSISTANT_TOKEN");
    error.status = 503;
    throw error;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FAVORITES_TIMEOUT_MS);

  const readLibrary = async (command, mediaType) => {
    const response = await fetchImpl(`${baseUrl}/api`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message_id: `favorites-${mediaType}`,
        command,
        args: { favorite: true, limit: 200 },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const error = new Error(
        `Music Assistant ${mediaType} favorites request failed with ${response.status}`
      );
      error.status = 502;
      throw error;
    }

    return mapFavoritePlaylists(await response.json(), baseUrl, mediaType);
  };

  try {
    const lists = await Promise.all(
      FAVORITE_LIBRARY_COMMANDS.map(([command, mediaType]) =>
        readLibrary(command, mediaType)
      )
    );
    const playlists = sortFavoritePlaylists(lists.flat());
    cache = { playlists, fetchedAt: Date.now() };
    return playlists;
  } finally {
    clearTimeout(timer);
  }
};

export const getFavoritePlaylists = async (options = {}) => {
  const isFresh =
    cache.playlists &&
    cache.fetchedAt != null &&
    Date.now() - cache.fetchedAt < CACHE_TTL_MS;

  if (isFresh) return cache.playlists;

  if (!inFlight) {
    inFlight = fetchFavoritePlaylists(options).finally(() => {
      inFlight = null;
    });
  }

  try {
    return await inFlight;
  } catch (error) {
    if (cache.playlists) {
      console.warn(
        "[music] Music Assistant refresh failed; serving stale favorites:",
        error.message || error
      );
      return cache.playlists;
    }
    throw error;
  }
};
