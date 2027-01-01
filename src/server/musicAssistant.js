import { pickQueuePlaylist } from "./pickQueuePlaylist.js";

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

const playlistTracksCache = new Map();
const queueCache = new Map();
const queuePlaybackCache = new Map();
const QUEUE_PAGE_SIZE = 500;
const QUEUE_MAX_ITEMS = 2000;
const QUEUE_CACHE_TTL_MS = 10_000;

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

export const mapQueuePlaylist = (queue, baseUrl) => {
  const sources = Array.isArray(queue?.sources) ? queue.sources : [];
  for (const source of sources) {
    if (source?.media_type === "playlist" && source?.name) {
      return mapFavoritePlaylist(source, baseUrl, "playlist");
    }
  }
  return undefined;
};

export const getPlaylistTrackArtist = (track) =>
  (Array.isArray(track?.artists) ? track.artists : [])
    .map((artist) => (typeof artist === "string" ? artist : artist?.name))
    .filter(Boolean)
    .join(", ");

export const mapPlaylistTrack = (track, baseUrl) => {
  if (!track?.name) return undefined;

  return {
    id: String(track.item_id || track.id || track.uri || track.name),
    name: track.name,
    uri: track.uri,
    mediaType: "track",
    description: track.provider || "library",
    artist: getPlaylistTrackArtist(track),
    duration: typeof track.duration === "number" ? track.duration : null,
    image: getFavoritePlaylistImageUrl(track, baseUrl),
  };
};

export const mapPlaylistTracks = (tracks, baseUrl) =>
  (Array.isArray(tracks) ? tracks : [])
    .map((track) => mapPlaylistTrack(track, baseUrl))
    .filter(Boolean);

export const mapQueueItem = (item, baseUrl, index) => {
  const media = item?.media_item || item;
  const mapped = mapPlaylistTrack(
    {
      ...media,
      name: media?.name || item?.name,
      duration:
        typeof media?.duration === "number" ? media.duration : item?.duration,
    },
    baseUrl
  );
  if (!mapped) return undefined;

  const queueImage =
    typeof item?.image === "string"
      ? item.image
      : getFavoritePlaylistImageUrl(
          { metadata: { images: item?.image ? [item.image] : [] } },
          baseUrl
        );

  return {
    ...mapped,
    image: mapped.image || queueImage,
    index,
    queueItemId: item?.queue_item_id,
  };
};

export const mapQueueItems = (items, baseUrl) =>
  (Array.isArray(items) ? items : [])
    .map((item, index) => mapQueueItem(item, baseUrl, index))
    .filter(Boolean);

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

const playlistTracksCacheKey = (itemId, provider) =>
  `${provider || "library"}:${itemId}`;

export const fetchPlaylistTracks = async ({
  itemId,
  provider = "library",
  fetchImpl = fetch,
  baseUrl = musicAssistantBaseUrl(),
  token = musicAssistantToken(),
} = {}) => {
  if (!token) {
    const error = new Error("Missing MUSIC_ASSISTANT_TOKEN");
    error.status = 503;
    throw error;
  }

  if (!itemId) {
    const error = new Error("Missing playlist id");
    error.status = 400;
    throw error;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FAVORITES_TIMEOUT_MS);

  try {
    const response = await fetchImpl(`${baseUrl}/api`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message_id: `playlist-tracks-${itemId}`,
        command: "music/playlists/playlist_tracks",
        args: {
          item_id: String(itemId),
          provider_instance_id_or_domain: provider || "library",
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const error = new Error(
        `Music Assistant playlist tracks request failed with ${response.status}`
      );
      error.status = 502;
      throw error;
    }

    const tracks = mapPlaylistTracks(await response.json(), baseUrl);
    playlistTracksCache.set(playlistTracksCacheKey(itemId, provider), {
      tracks,
      fetchedAt: Date.now(),
    });
    return tracks;
  } finally {
    clearTimeout(timer);
  }
};

export const getPlaylistTracks = async ({
  itemId,
  provider = "library",
  ...options
} = {}) => {
  const key = playlistTracksCacheKey(itemId, provider);
  const cached = playlistTracksCache.get(key);
  const isFresh =
    cached?.tracks &&
    cached.fetchedAt != null &&
    Date.now() - cached.fetchedAt < CACHE_TTL_MS;

  if (isFresh) return cached.tracks;

  try {
    return await fetchPlaylistTracks({ itemId, provider, ...options });
  } catch (error) {
    if (cached?.tracks) {
      console.warn(
        "[music] Music Assistant playlist tracks refresh failed; serving stale tracks:",
        error.message || error
      );
      return cached.tracks;
    }
    throw error;
  }
};

const musicAssistantRequest = async ({
  command,
  args,
  fetchImpl = fetch,
  baseUrl = musicAssistantBaseUrl(),
  token = musicAssistantToken(),
  timeoutMs = FAVORITES_TIMEOUT_MS,
} = {}) => {
  if (!token) {
    const error = new Error("Missing MUSIC_ASSISTANT_TOKEN");
    error.status = 503;
    throw error;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${baseUrl}/api`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message_id: command,
        command,
        args,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const error = new Error(
        `Music Assistant ${command} request failed with ${response.status}`
      );
      error.status = 502;
      throw error;
    }

    return response.json();
  } finally {
    clearTimeout(timer);
  }
};

export const fetchQueueItems = async ({
  queueId,
  fetchImpl = fetch,
  baseUrl = musicAssistantBaseUrl(),
  token = musicAssistantToken(),
} = {}) => {
  if (!queueId) {
    const error = new Error("Missing queue id");
    error.status = 400;
    throw error;
  }

  const items = [];
  let offset = 0;

  while (items.length < QUEUE_MAX_ITEMS) {
    const page = await musicAssistantRequest({
      command: "player_queues/items",
      args: {
        queue_id: queueId,
        limit: QUEUE_PAGE_SIZE,
        offset,
      },
      fetchImpl,
      baseUrl,
      token,
    });
    const rows = Array.isArray(page) ? page : [];
    items.push(...rows);
    if (rows.length < QUEUE_PAGE_SIZE) break;
    offset += QUEUE_PAGE_SIZE;
  }

  const tracks = mapQueueItems(items.slice(0, QUEUE_MAX_ITEMS), baseUrl);
  queueCache.set(queueId, { tracks, fetchedAt: Date.now() });
  return tracks;
};

export const getQueueItems = async ({ queueId, ...options } = {}) => {
  const cached = queueCache.get(queueId);
  const isFresh =
    cached?.tracks &&
    cached.fetchedAt != null &&
    Date.now() - cached.fetchedAt < QUEUE_CACHE_TTL_MS;

  if (isFresh) return cached.tracks;

  try {
    return await fetchQueueItems({ queueId, ...options });
  } catch (error) {
    if (cached?.tracks) {
      console.warn(
        "[music] Music Assistant queue refresh failed; serving stale queue:",
        error.message || error
      );
      return cached.tracks;
    }
    throw error;
  }
};

export const fetchQueuePlayback = async ({
  queueId,
  fetchImpl = fetch,
  baseUrl = musicAssistantBaseUrl(),
  token = musicAssistantToken(),
} = {}) => {
  if (!queueId) {
    const error = new Error("Missing queue id");
    error.status = 400;
    throw error;
  }

  const queue = await musicAssistantRequest({
    command: "player_queues/get",
    args: { queue_id: queueId },
    fetchImpl,
    baseUrl,
    token,
  });
  const sourcePlaylist = mapQueuePlaylist(queue, baseUrl);
  if (sourcePlaylist) {
    const tracks = await getPlaylistTracks({
      itemId: sourcePlaylist.id,
      provider: sourcePlaylist.description,
      fetchImpl,
      baseUrl,
      token,
    });
    const playback = {
      tracks,
      playlist: sourcePlaylist,
      listKind: "playlist",
    };
    queuePlaybackCache.set(queueId, { playback, fetchedAt: Date.now() });
    return playback;
  }

  const tracks = await fetchQueueItems({
    queueId,
    fetchImpl,
    baseUrl,
    token,
  });
  const inferredPlaylist = await inferQueuePlaylist({
    queue,
    queueTracks: tracks,
    fetchImpl,
    baseUrl,
    token,
  });

  if (inferredPlaylist) {
    const playlistTracks = await getPlaylistTracks({
      itemId: inferredPlaylist.id,
      provider: inferredPlaylist.description,
      fetchImpl,
      baseUrl,
      token,
    });
    const playback = {
      tracks: playlistTracks,
      playlist: inferredPlaylist,
      listKind: "playlist",
    };
    queuePlaybackCache.set(queueId, { playback, fetchedAt: Date.now() });
    return playback;
  }

  const playback = { tracks, playlist: null, listKind: "queue" };
  queuePlaybackCache.set(queueId, { playback, fetchedAt: Date.now() });
  return playback;
};

const inferQueuePlaylist = async ({
  queue,
  queueTracks,
  fetchImpl,
  baseUrl,
  token,
}) => {
  try {
    const favorites = await getFavoritePlaylists({
      fetchImpl,
      baseUrl,
      token,
    });
    const playlists = [];
    for (const playlist of favorites.filter(
      (item) => item.mediaType === "playlist"
    )) {
      try {
        const tracks = await getPlaylistTracks({
          itemId: playlist.id,
          provider: playlist.description,
          fetchImpl,
          baseUrl,
          token,
        });
        playlists.push({ playlist, tracks });
      } catch {
        // Skip a favorite playlist that cannot be read.
      }
    }

    const current = mapQueueItem(queue?.current_item, baseUrl, 0);
    return pickQueuePlaylist({
      queueTracks,
      currentTrackName: current?.name,
      playlists,
    });
  } catch (error) {
    console.warn(
      "[music] Could not infer the active playlist from the queue:",
      error.message || error
    );
    return undefined;
  }
};

export const getQueuePlayback = async ({ queueId, ...options } = {}) => {
  const cached = queuePlaybackCache.get(queueId);
  const isFresh =
    cached?.playback &&
    cached.fetchedAt != null &&
    Date.now() - cached.fetchedAt < QUEUE_CACHE_TTL_MS;

  if (isFresh) return cached.playback;

  try {
    return await fetchQueuePlayback({ queueId, ...options });
  } catch (error) {
    if (cached?.playback) {
      console.warn(
        "[music] Music Assistant playback list refresh failed; serving stale list:",
        error.message || error
      );
      return cached.playback;
    }
    throw error;
  }
};

export const clearQueueCaches = (queueId) => {
  if (!queueId) return;
  queueCache.delete(queueId);
  queuePlaybackCache.delete(queueId);
};
