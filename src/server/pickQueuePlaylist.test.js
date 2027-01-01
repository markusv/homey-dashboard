import { describe, expect, it } from "vitest";
import { pickQueuePlaylist } from "./pickQueuePlaylist";

const fabianPlaylist = {
  playlist: { id: "85", name: "Fabian", uri: "library://playlist/85" },
  tracks: [
    { name: "Bøgda" },
    { name: "SAMMEN FOR NORGE" },
    { name: "Vikingblod (Norway Row Chant)" },
    { name: "Fisk Og Brokkoli" },
    { name: "Fire Elementer" },
  ],
};

const adrianPlaylist = {
  playlist: { id: "84", name: "Adrian", uri: "library://playlist/84" },
  tracks: [
    { name: "Bøgda" },
    { name: "Postmann Pat" },
    { name: "Brannmann Sam" },
  ],
};

describe("pickQueuePlaylist", () => {
  it("picks the playlist that covers the leftover queue", () => {
    expect(
      pickQueuePlaylist({
        queueTracks: [
          { name: "Bøgda" },
          { name: "APT." },
          { name: "Bøgda" },
          { name: "SAMMEN FOR NORGE" },
          { name: "Vikingblod (Norway Row Chant)" },
          { name: "Fisk Og Brokkoli" },
          { name: "Fire Elementer" },
        ],
        currentTrackName: "Fire Elementer",
        playlists: [adrianPlaylist, fabianPlaylist],
      })
    ).toEqual(fabianPlaylist.playlist);
  });

  it("returns nothing when the queue does not match a playlist", () => {
    expect(
      pickQueuePlaylist({
        queueTracks: [{ name: "TV Audio" }, { name: "P7 Klem" }],
        currentTrackName: "TV Audio",
        playlists: [fabianPlaylist],
      })
    ).toBeUndefined();
  });
});
