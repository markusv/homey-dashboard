import { describe, expect, it } from "vitest";
import {
  getFavoritePlaylistImageUrl,
  getPlaylistTrackArtist,
  mapFavoritePlaylist,
  mapFavoritePlaylists,
  mapPlaylistTrack,
  mapPlaylistTracks,
  mapQueueItem,
  mapQueuePlaylist,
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

describe("getPlaylistTrackArtist", () => {
  it("joins artist names", () => {
    expect(
      getPlaylistTrackArtist({
        artists: [{ name: "Hagle" }, { name: "Staysman" }],
      })
    ).toBe("Hagle, Staysman");
  });

  it("joins artist names that arrive as strings", () => {
    expect(
      getPlaylistTrackArtist({
        artists: ["Hagle", "Staysman"],
      })
    ).toBe("Hagle, Staysman");
  });
});

describe("mapPlaylistTrack", () => {
  it("maps a playlist track for the song list", () => {
    expect(
      mapPlaylistTrack(
        {
          item_id: "1kt1CV8cTRpOFLlupbp00i",
          name: "Bøgda",
          uri: "spotify://track/1",
          provider: "spotify--abc",
          duration: 164,
          artists: [{ name: "Hagle" }, { name: "Staysman" }],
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
      id: "1kt1CV8cTRpOFLlupbp00i",
      name: "Bøgda",
      uri: "spotify://track/1",
      mediaType: "track",
      description: "spotify--abc",
      artist: "Hagle, Staysman",
      duration: 164,
      image: "https://i.scdn.co/image/cover",
    });
  });
});

describe("mapPlaylistTracks", () => {
  it("drops tracks without a name", () => {
    expect(
      mapPlaylistTracks(
        [{ item_id: "1" }, { item_id: "2", name: "Tåfis", duration: 178 }],
        "http://192.168.68.82:8095"
      )
    ).toEqual([
      {
        id: "2",
        name: "Tåfis",
        uri: undefined,
        mediaType: "track",
        description: "library",
        artist: "",
        duration: 178,
        image: undefined,
      },
    ]);
  });
});

describe("mapQueuePlaylist", () => {
  it("maps the active playlist source on a speaker queue", () => {
    expect(
      mapQueuePlaylist(
        {
          sources: [
            {
              item_id: "85",
              name: "Fabian",
              uri: "library://playlist/85",
              provider: "library",
              media_type: "playlist",
            },
          ],
        },
        "http://192.168.68.82:8095"
      )
    ).toEqual({
      id: "85",
      name: "Fabian",
      uri: "library://playlist/85",
      mediaType: "playlist",
      description: "library",
      image: undefined,
    });
  });

  it("ignores queue sources that are not playlists", () => {
    expect(
      mapQueuePlaylist(
        {
          sources: [{ name: "NRK P1", media_type: "radio", item_id: "p1" }],
        },
        "http://192.168.68.82:8095"
      )
    ).toBeUndefined();
  });
});

describe("mapQueueItem", () => {
  it("maps a queue item with string artists", () => {
    expect(
      mapQueueItem(
        {
          queue_item_id: "q1",
          index: 0,
          sort_index: 3,
          name: "Fisk Og Brokkoli",
          duration: 120,
          media_item: {
            item_id: "track-1",
            name: "Fisk Og Brokkoli",
            uri: "library://track/1",
            provider: "library",
            duration: 120,
            artists: ["Barnesprell"],
            metadata: {
              images: [
                {
                  path: "https://example.com/cover.jpg",
                  remotely_accessible: true,
                },
              ],
            },
          },
        },
        "http://192.168.68.82:8095",
        0
      )
    ).toEqual({
      id: "track-1",
      name: "Fisk Og Brokkoli",
      uri: "library://track/1",
      mediaType: "track",
      description: "library",
      artist: "Barnesprell",
      duration: 120,
      image: "https://example.com/cover.jpg",
      index: 0,
      queueItemId: "q1",
    });
  });
});
