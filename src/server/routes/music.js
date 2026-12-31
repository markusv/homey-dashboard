import { getHomey } from "../homeyClient.js";
import {
  getFavoritePlaylists,
  getPlaylistTracks,
  getQueuePlayback,
  playQueueIndex,
} from "../musicAssistant.js";

const getSpeakerQueueId = async (deviceId) => {
  const homey = await getHomey();
  const device = await homey.devices.getDevice({ id: deviceId });
  const queueId = device?.data?.id;
  if (!queueId) {
    const error = new Error("Speaker has no Music Assistant queue");
    error.status = 404;
    throw error;
  }
  return String(queueId);
};

export const getMusicFavorites = async (_req, res) => {
  try {
    const playlists = await getFavoritePlaylists();
    res.set("cache-control", "no-store");
    res.json({ playlists });
  } catch (error) {
    console.error("[music]", error);
    res.set("cache-control", "no-store");
    res.status(error.status || 502).json({
      error: "music_assistant_favorites_failed",
      message: error.message || String(error),
      playlists: [],
    });
  }
};

export const getMusicPlaylistTracks = async (req, res) => {
  const itemId = String(req.query.id || "").trim();
  const provider = String(req.query.provider || "library").trim() || "library";

  if (!itemId) {
    res.set("cache-control", "no-store");
    res.status(400).json({
      error: "music_assistant_playlist_tracks_failed",
      message: "Missing playlist id",
      tracks: [],
    });
    return;
  }

  try {
    const tracks = await getPlaylistTracks({ itemId, provider });
    res.set("cache-control", "no-store");
    res.json({ tracks });
  } catch (error) {
    console.error("[music]", error);
    res.set("cache-control", "no-store");
    res.status(error.status || 502).json({
      error: "music_assistant_playlist_tracks_failed",
      message: error.message || String(error),
      tracks: [],
    });
  }
};

export const getMusicQueue = async (req, res) => {
  const deviceId = String(req.query.deviceId || "").trim();

  if (!deviceId) {
    res.set("cache-control", "no-store");
    res.status(400).json({
      error: "music_assistant_queue_failed",
      message: "Missing speaker id",
      tracks: [],
    });
    return;
  }

  try {
    const queueId = await getSpeakerQueueId(deviceId);
    const playback = await getQueuePlayback({ queueId });
    res.set("cache-control", "no-store");
    res.json(playback);
  } catch (error) {
    console.error("[music]", error);
    res.set("cache-control", "no-store");
    res.status(error.status || 502).json({
      error: "music_assistant_queue_failed",
      message: error.message || String(error),
      tracks: [],
      playlist: null,
      listKind: "queue",
    });
  }
};

export const playMusicQueueIndex = async (req, res) => {
  const deviceId = String(req.query.deviceId || "").trim();
  const index = Number(req.query.index);

  if (!deviceId || !Number.isInteger(index) || index < 0) {
    res.set("cache-control", "no-store");
    res.status(400).json({
      error: "music_assistant_queue_play_failed",
      message: "Missing speaker id or queue index",
    });
    return;
  }

  try {
    const queueId = await getSpeakerQueueId(deviceId);
    await playQueueIndex({ queueId, index });
    res.set("cache-control", "no-store");
    res.json({ ok: true });
  } catch (error) {
    console.error("[music]", error);
    res.set("cache-control", "no-store");
    res.status(error.status || 502).json({
      error: "music_assistant_queue_play_failed",
      message: error.message || String(error),
    });
  }
};

export const registerMusicRoutes = (app) => {
  app.get("/api/read/music/favorites", getMusicFavorites);
  app.get("/api/read/music/playlist-tracks", getMusicPlaylistTracks);
  app.get("/api/read/music/queue", getMusicQueue);
  app.post("/api/music/queue/play", playMusicQueueIndex);
};
