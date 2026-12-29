import { use } from "react";
import { getHomey } from "../../../../helpers/getHomey";
import { getMusicAssistantPlayRequest } from "../Speakers.helpers";

export const MUSIC_FAVORITES_REFRESH_MS = 5 * 60 * 1000;

let favoritesResource = null;
let fetchedAt = 0;

const asFulfilled = (value) => ({
  status: "fulfilled",
  value,
  then: (resolve) => Promise.resolve(value).then(resolve),
});

const readFavorites = async (response) => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || "Kunne ikke hente favoritter");
  }
  return Array.isArray(body.playlists) ? body.playlists : [];
};

export const fetchMusicAssistantFavorites = async () => {
  const response = await fetch("/api/read/music/favorites");
  return readFavorites(response);
};

export const loadLiveMusicAssistantFavorites = async () => {
  try {
    const playlists = await fetchMusicAssistantFavorites();
    const next = { playlists, error: undefined };
    favoritesResource = asFulfilled(next);
    fetchedAt = Date.now();
    return next;
  } catch (caught) {
    const next = {
      playlists: favoritesResource?.value?.playlists || [],
      error: String(caught?.message || "Kunne ikke hente favoritter"),
    };
    if (!next.playlists.length) favoritesResource = asFulfilled(next);
    return next;
  }
};

export const getMusicAssistantFavoritesResource = () => {
  if (favoritesResource) return favoritesResource;
  favoritesResource = loadLiveMusicAssistantFavorites();
  return favoritesResource;
};

export const prefetchMusicAssistantFavorites = () => {
  if (Date.now() - fetchedAt < MUSIC_FAVORITES_REFRESH_MS && fetchedAt) return;
  loadLiveMusicAssistantFavorites();
};

export const useGetMusicAssistantFavorites = () =>
  use(getMusicAssistantFavoritesResource());

export const playMusicAssistantFavorite = async (deviceId, item) => {
  const homeyApi = await getHomey();
  const request = getMusicAssistantPlayRequest(deviceId, item);
  await homeyApi.flow.runFlowCardAction({
    uri: "homey:manager:flow",
    ...request,
  });
};
