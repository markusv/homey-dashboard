import {
  clearQueueCaches,
  getFavoritePlaylists,
  getPlaylistTracks,
  getQueuePlayback,
} from "../musicAssistant.js";
import {
  connectMusicAssistantSocket,
  getDashboardSpeakers,
  runSpeakerCommand,
  sendMusicAssistantCommand,
  subscribeDashboardSpeakers,
} from "../musicAssistantSocket.js";

const readPlayerId = (req) =>
  String(
    req.query.playerId || req.query.deviceId || req.body?.playerId || ""
  ).trim();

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

export const getMusicSpeakers = (_req, res) => {
  connectMusicAssistantSocket();
  res.set("cache-control", "no-store");
  res.json({ speakers: getDashboardSpeakers() });
};

export const streamMusicSpeakers = (req, res) => {
  connectMusicAssistantSocket();
  res.set({
    "cache-control": "no-store",
    "content-type": "text/event-stream",
    connection: "keep-alive",
  });
  res.flushHeaders?.();
  res.write(
    `data: ${JSON.stringify({ speakers: getDashboardSpeakers() })}\n\n`
  );

  const unsubscribe = subscribeDashboardSpeakers((speakers) => {
    res.write(`data: ${JSON.stringify({ speakers })}\n\n`);
  });

  req.on("close", unsubscribe);
};

export const postMusicSpeakerCommand = async (req, res) => {
  const playerId = readPlayerId(req);
  const action = String(req.body?.action || req.query.action || "").trim();
  const value = req.body?.value ?? req.query.value;

  if (!playerId || !action) {
    res.set("cache-control", "no-store");
    res.status(400).json({
      error: "music_assistant_speaker_command_failed",
      message: "Missing speaker id or action",
    });
    return;
  }

  try {
    await runSpeakerCommand(playerId, action, value);
    res.set("cache-control", "no-store");
    res.json({ ok: true });
  } catch (error) {
    console.error("[music]", error);
    res.set("cache-control", "no-store");
    res.status(error.status || 502).json({
      error: "music_assistant_speaker_command_failed",
      message: error.message || String(error),
    });
  }
};

export const getMusicQueue = async (req, res) => {
  const playerId = readPlayerId(req);

  if (!playerId) {
    res.set("cache-control", "no-store");
    res.status(400).json({
      error: "music_assistant_queue_failed",
      message: "Missing speaker id",
      tracks: [],
    });
    return;
  }

  try {
    const playback = await getQueuePlayback({ queueId: playerId });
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
  const playerId = readPlayerId(req);
  const queueItemId = String(
    req.query.queueItemId || req.body?.queueItemId || ""
  ).trim();
  const index = Number(req.query.index ?? req.body?.index);
  const playTarget = queueItemId || index;

  if (!playerId || (!queueItemId && (!Number.isInteger(index) || index < 0))) {
    res.set("cache-control", "no-store");
    res.status(400).json({
      error: "music_assistant_queue_play_failed",
      message: "Missing speaker id or queue item",
    });
    return;
  }

  try {
    await sendMusicAssistantCommand("player_queues/play_index", {
      queue_id: playerId,
      index: playTarget,
    });
    clearQueueCaches(playerId);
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
  app.get("/api/read/music/speakers", getMusicSpeakers);
  app.get("/api/read/music/speakers/events", streamMusicSpeakers);
  app.post("/api/music/speakers/command", postMusicSpeakerCommand);
  app.get("/api/read/music/queue", getMusicQueue);
  app.post("/api/music/queue/play", playMusicQueueIndex);
};
