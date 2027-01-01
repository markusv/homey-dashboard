import { describe, expect, it } from "vitest";
import {
  KITCHEN_SPEAKER_ID,
  SPEAKER_LIST_ORDER,
  SPEAKERS_VIEW,
} from "./Speakers.constants";
import {
  getMusicSpeakers,
  getSpeakerAlbumArtUrl,
  getSpeakerShareName,
  getSpeakersHeaderTitle,
} from "./Speakers.helpers";

describe("getMusicSpeakers", () => {
  it("sorts Music Assistant speakers in list order", () => {
    const speakers = [...SPEAKER_LIST_ORDER].reverse().map((id) => ({
      id,
      name: id,
    }));
    expect(getMusicSpeakers(speakers).map((speaker) => speaker.id)).toEqual(
      SPEAKER_LIST_ORDER
    );
  });

  it("returns an empty list when speakers are missing", () => {
    expect(getMusicSpeakers(undefined)).toEqual([]);
  });
});

describe("getSpeakerShareName", () => {
  it("builds a unique name for shared view transitions", () => {
    expect(getSpeakerShareName("art", "abc")).toBe("speaker-art-abc");
    expect(getSpeakerShareName("name")).toBeUndefined();
  });

  it("replaces characters that are unsafe in a transition name", () => {
    expect(getSpeakerShareName("art", "wiim_uuid:FF")).toBe(
      "speaker-art-wiim_uuid-FF"
    );
  });
});

describe("getSpeakerAlbumArtUrl", () => {
  it("returns the Music Assistant cover when a track is loaded", () => {
    expect(
      getSpeakerAlbumArtUrl({
        id: KITCHEN_SPEAKER_ID,
        track: "P7 Klem",
        imageUrl: "http://cover",
      })
    ).toBe("http://cover");
  });
});

describe("getSpeakersHeaderTitle", () => {
  it("uses the list, player, and library titles", () => {
    expect(getSpeakersHeaderTitle({ view: SPEAKERS_VIEW.LIST })).toBe(
      "Høyttalere"
    );
    expect(
      getSpeakersHeaderTitle({
        view: SPEAKERS_VIEW.PLAYER,
        selectedName: "Kjøkken",
      })
    ).toBe("Kjøkken");
    expect(
      getSpeakersHeaderTitle({
        view: SPEAKERS_VIEW.LIBRARY,
      })
    ).toBe("Favoritter");
  });
});
