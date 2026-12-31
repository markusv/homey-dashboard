import { describe, expect, it } from "vitest";
import { isPlaylistFavorite } from "./isPlaylistFavorite";

describe("isPlaylistFavorite", () => {
  it("opens playlists and plays other favorites immediately", () => {
    expect(isPlaylistFavorite({ mediaType: "playlist" })).toBe(true);
    expect(isPlaylistFavorite({ mediaType: "radio" })).toBe(false);
    expect(isPlaylistFavorite({ mediaType: "album" })).toBe(false);
  });
});
