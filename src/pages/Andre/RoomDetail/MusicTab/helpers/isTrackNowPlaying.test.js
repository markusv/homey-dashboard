import { describe, expect, it } from "vitest";
import { isTrackNowPlaying } from "./isTrackNowPlaying";

describe("isTrackNowPlaying", () => {
  it("matches the current track even when artist separators differ", () => {
    expect(
      isTrackNowPlaying(
        { name: "Bøgda", artist: "Hagle, Staysman" },
        { trackName: "Bøgda", artist: "Hagle/Staysman" }
      )
    ).toBe(true);
  });

  it("matches on title when artist is missing", () => {
    expect(
      isTrackNowPlaying({ name: "Bøgda" }, { trackName: "Bøgda", artist: "" })
    ).toBe(true);
  });

  it("rejects a different song", () => {
    expect(
      isTrackNowPlaying(
        { name: "Tåfis", artist: "Turbotroll" },
        { trackName: "Bøgda", artist: "Hagle/Staysman" }
      )
    ).toBe(false);
  });
});
