import { describe, expect, it } from "vitest";
import { SPEAKER_KIND, SPEAKERS_VIEW } from "./Speakers.constants";
import {
  getMusicAssistantPlayRequest,
  getMusicSpeakers,
  getSpeakerKind,
  getSpeakerShareName,
  getSpeakersHeaderTitle,
  isMusicSpeaker,
} from "./Speakers.helpers";

const speaker = (overrides = {}) => ({
  id: "ae8381c7-e1e1-4635-b697-0efa8ff68718",
  name: "Kjøkken MA",
  driverId: "homey:app:com.cyrilhendriks.musicassistant:music_speaker",
  capabilities: ["speaker_playing", "speaker_track"],
  capabilitiesObj: {
    speaker_playing: { value: false },
  },
  ...overrides,
});

describe("isMusicSpeaker", () => {
  it("accepts devices with speaker_playing", () => {
    expect(isMusicSpeaker(speaker())).toBe(true);
  });

  it("rejects lights and missing devices", () => {
    expect(isMusicSpeaker(undefined)).toBe(false);
    expect(
      isMusicSpeaker({
        id: "light-1",
        capabilities: ["onoff", "dim"],
        capabilitiesObj: {},
      })
    ).toBe(false);
  });
});

describe("getSpeakerKind", () => {
  it("detects Music Assistant from driverId", () => {
    expect(getSpeakerKind(speaker())).toBe(SPEAKER_KIND.MUSIC_ASSISTANT);
  });

  it("falls back to other", () => {
    expect(
      getSpeakerKind(speaker({ driverId: "homey:app:com.example:foo" }))
    ).toBe(SPEAKER_KIND.OTHER);
    expect(getSpeakerKind(undefined)).toBe(SPEAKER_KIND.OTHER);
  });
});

describe("getMusicSpeakers", () => {
  it("keeps only the six Music Assistant speakers in list order", () => {
    const devices = {
      hovedbad: speaker({
        id: "31698ff3-5b05-4ef1-a535-5f1ae1d964ba",
        name: "Hovedbad MA",
      }),
      loft: speaker({
        id: "886fca5c-2136-43fc-8a5b-fa32c0d31dc0",
        name: "Loft MA",
      }),
      adrian: speaker({
        id: "6852855c-2496-497b-85ac-016ab8779c32",
        name: "Adrians Høyttaler MA",
      }),
      stue: speaker({
        id: "17cb828e-43ac-4d37-80b3-0a8060d23815",
        name: "Stue MA",
      }),
      fabian: speaker({
        id: "1e988d65-cad6-4360-b13e-494786a69b94",
        name: "Fabians Høyttaler MA",
      }),
      kitchen: speaker({
        id: "ae8381c7-e1e1-4635-b697-0efa8ff68718",
        name: "Kjøkken MA",
      }),
      sonosKitchen: speaker({
        id: "ac98800b-cc10-4d6d-816e-9d8c320593b4",
        name: "Sonos Kjøkken",
        driverId: "homey:app:com.sonos:cloud",
      }),
      extra: speaker({ id: "new-sonos", name: "Bad" }),
      light: { id: "light", name: "Taklys", capabilities: ["onoff"] },
    };

    expect(getMusicSpeakers(devices).map((device) => device.name)).toEqual([
      "Kjøkken MA",
      "Fabians Høyttaler MA",
      "Stue MA",
      "Loft MA",
      "Adrians Høyttaler MA",
      "Hovedbad MA",
    ]);
  });

  it("accepts an array of devices", () => {
    expect(getMusicSpeakers([speaker({ name: "Kjøkken MA" })])).toHaveLength(1);
  });

  it("returns an empty list when devices are missing", () => {
    expect(getMusicSpeakers(undefined)).toEqual([]);
  });
});

describe("getSpeakerShareName", () => {
  it("builds a unique name for shared view transitions", () => {
    expect(getSpeakerShareName("art", "abc")).toBe("speaker-art-abc");
    expect(getSpeakerShareName("name")).toBeUndefined();
  });
});

describe("getMusicAssistantPlayRequest", () => {
  it("plays a radio station with the station card", () => {
    expect(
      getMusicAssistantPlayRequest("speaker-1", {
        id: "1",
        name: "P4",
        uri: "library://radio/1",
        mediaType: "radio",
        description: "library",
      })
    ).toEqual({
      id: "homey:device:speaker-1:play_radio_station",
      args: {
        station: {
          id: "1",
          name: "P4",
          uri: "library://radio/1",
          description: "library",
        },
      },
    });
  });

  it("keeps playlists on the playlist card", () => {
    expect(
      getMusicAssistantPlayRequest("speaker-1", {
        id: "84",
        name: "Adrian",
        uri: "library://playlist/84",
        mediaType: "playlist",
      }).id
    ).toBe("homey:device:speaker-1:play_playlist");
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
        selectedName: "Kjøkken MA",
      })
    ).toBe("Kjøkken MA");
    expect(
      getSpeakersHeaderTitle({
        view: SPEAKERS_VIEW.LIBRARY,
      })
    ).toBe("Favoritter");
  });
});
