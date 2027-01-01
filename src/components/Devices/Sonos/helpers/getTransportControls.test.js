import { describe, expect, it } from "vitest";
import { getTransportControls } from "./getTransportControls";

describe("getTransportControls", () => {
  it("keeps prev, play, and next in place while the speaker is still loading", () => {
    expect(getTransportControls(undefined)).toEqual({
      pending: true,
      showShuffle: false,
      showRepeat: false,
      showPrev: true,
      showNext: true,
      isPlaying: false,
    });
  });

  it("shows the Music Assistant transport state", () => {
    expect(
      getTransportControls({
        playing: true,
        canShuffle: true,
        canRepeat: true,
        canPrev: true,
        canNext: true,
      })
    ).toEqual({
      pending: false,
      showShuffle: true,
      showRepeat: true,
      showPrev: true,
      showNext: true,
      isPlaying: true,
    });
  });
});
