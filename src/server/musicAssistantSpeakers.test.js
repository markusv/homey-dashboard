import { describe, expect, it } from "vitest";
import { KITCHEN_SPEAKER_ID } from "../components/Devices/Speakers/Speakers.constants.js";
import {
  mapDashboardSpeakers,
  mapMusicAssistantSpeaker,
  musicAssistantSocketUrl,
} from "./musicAssistantSpeakers.js";

describe("musicAssistantSocketUrl", () => {
  it("turns the HTTP base URL into the Music Assistant websocket URL", () => {
    expect(musicAssistantSocketUrl("http://192.168.68.82:8095")).toBe(
      "ws://192.168.68.82:8095/ws"
    );
  });
});

describe("mapMusicAssistantSpeaker", () => {
  it("maps player media, volume, and queue shuffle", () => {
    expect(
      mapMusicAssistantSpeaker({
        player: {
          player_id: KITCHEN_SPEAKER_ID,
          display_name: "Kjøkken",
          available: true,
          playback_state: "playing",
          volume_level: 18,
          supported_features: ["pause", "next_previous", "play_media"],
          current_media: {
            title: "P7 Klem",
            artist: "P7",
            album: "Radio",
            image_url: "http://cover",
          },
        },
        queue: {
          queue_id: KITCHEN_SPEAKER_ID,
          shuffle_enabled: true,
          repeat_mode: "all",
        },
      })
    ).toMatchObject({
      id: KITCHEN_SPEAKER_ID,
      name: "Kjøkken",
      playing: true,
      track: "P7 Klem",
      artist: "P7",
      volume: 18,
      shuffle: true,
      repeatMode: "all",
      canNext: true,
      canPrev: true,
    });
  });
});

describe("mapDashboardSpeakers", () => {
  it("returns the six dashboard speakers in list order", () => {
    const speakers = mapDashboardSpeakers({
      players: [
        {
          player_id: KITCHEN_SPEAKER_ID,
          name: "Kjøkken",
          playback_state: "idle",
        },
      ],
    });
    expect(speakers).toHaveLength(6);
    expect(speakers[0].id).toBe(KITCHEN_SPEAKER_ID);
    expect(speakers[0].name).toBe("Kjøkken");
  });
});
