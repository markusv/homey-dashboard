import { describe, expect, it } from "vitest";
import {
  getFavoritePlaylistImageUrl,
  mapFavoritePlaylist,
  mapFavoritePlaylists,
  musicAssistantBaseUrl,
  sortFavoritePlaylists,
} from "./musicAssistant";

describe("musicAssistantBaseUrl", () => {
  it("keeps an http URL and strips a trailing slash", () => {
    expect(musicAssistantBaseUrl("http://192.168.68.82:8095/")).toBe(
      "http://192.168.68.82:8095"
    );
  });

  it("treats a host and port as http", () => {
    expect(musicAssistantBaseUrl("192.168.68.82:8095")).toBe(
      "http://192.168.68.82:8095"
    );
  });
});

describe("getFavoritePlaylistImageUrl", () => {
  it("uses a remotely accessible cover URL", () => {
    expect(
      getFavoritePlaylistImageUrl(
        {
          metadata: {
            images: [
              {
                path: "https://i.scdn.co/image/cover",
                remotely_accessible: true,
                proxy_id: "abc",
              },
            ],
          },
        },
        "http://192.168.68.82:8095"
      )
    ).toBe("https://i.scdn.co/image/cover");
  });

  it("falls back to the Music Assistant image proxy", () => {
    expect(
      getFavoritePlaylistImageUrl(
        {
          metadata: {
            images: [
              {
                path: "/local/cover.jpg",
                remotely_accessible: false,
                proxy_id: "abc123",
              },
            ],
          },
        },
        "http://192.168.68.82:8095"
      )
    ).toBe("http://192.168.68.82:8095/imageproxy/abc123?size=256&fmt=jpeg");
  });
});

describe("mapFavoritePlaylist", () => {
  it("maps a library playlist for the dashboard grid", () => {
    expect(
      mapFavoritePlaylist(
        {
          item_id: "84",
          name: "Adrian",
          uri: "library://playlist/84",
          provider: "library",
          metadata: {
            images: [
              {
                path: "https://i.scdn.co/image/cover",
                remotely_accessible: true,
              },
            ],
          },
        },
        "http://192.168.68.82:8095"
      )
    ).toEqual({
      id: "84",
      name: "Adrian",
      uri: "library://playlist/84",
      mediaType: "playlist",
      description: "library",
      image: "https://i.scdn.co/image/cover",
    });
  });

  it("keeps a radio station as radio", () => {
    expect(
      mapFavoritePlaylist(
        {
          item_id: "1",
          name: "P4",
          uri: "library://radio/1",
          provider: "library",
          media_type: "radio",
        },
        "http://192.168.68.82:8095",
        "radio"
      )
    ).toMatchObject({
      id: "1",
      name: "P4",
      uri: "library://radio/1",
      mediaType: "radio",
    });
  });
});

describe("mapFavoritePlaylists", () => {
  it("drops items without a name", () => {
    expect(
      mapFavoritePlaylists(
        [{ item_id: "1" }, { item_id: "2", name: "ny" }],
        "http://192.168.68.82:8095"
      )
    ).toEqual([
      {
        id: "2",
        name: "ny",
        uri: undefined,
        mediaType: "playlist",
        description: "library",
        image: undefined,
      },
    ]);
  });
});

describe("sortFavoritePlaylists", () => {
  it("sorts playlists and radio stations by name", () => {
    expect(
      sortFavoritePlaylists([
        { name: "ny" },
        { name: "P4" },
        { name: "Adrian" },
        { name: "NRK mP3" },
      ]).map((item) => item.name)
    ).toEqual(["Adrian", "NRK mP3", "ny", "P4"]);
  });
});
