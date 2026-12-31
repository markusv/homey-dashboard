import { describe, expect, it } from "vitest";
import { MUSIC_VIEW } from "../MusicTab.constants";
import { getMusicStartView } from "./getMusicStartView";

describe("getMusicStartView", () => {
  it("opens the player when a track is loaded", () => {
    expect(getMusicStartView({ trackName: "Bøgda", isPlaying: false })).toBe(
      MUSIC_VIEW.PLAYER
    );
  });

  it("opens favorites when nothing is loaded", () => {
    expect(getMusicStartView({ trackName: "", isPlaying: false })).toBe(
      MUSIC_VIEW.FAVORITES
    );
  });
});
