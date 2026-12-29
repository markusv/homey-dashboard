import { getFavoritePlaylists } from "../musicAssistant.js";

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

export const registerMusicRoutes = (app) => {
  app.get("/api/read/music/favorites", getMusicFavorites);
};
