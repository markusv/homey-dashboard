import { describe, expect, it } from "vitest";
import { ROOM_TAB } from "../RoomDetail/RoomDetail.constants";
import { getRoomTabs } from "./getRoomTabs";

describe("getRoomTabs", () => {
  it("returns Rom and Klima for rooms without a speaker", () => {
    expect(getRoomTabs({ id: "gang" }).map((tab) => tab.id)).toEqual([
      ROOM_TAB.ROOM,
      ROOM_TAB.CLIMATE,
    ]);
  });

  it("adds Musikk when the room has a speaker", () => {
    expect(
      getRoomTabs({ id: "adrian", speakerDeviceId: "speaker-1" }).map(
        (tab) => tab.id
      )
    ).toEqual([ROOM_TAB.ROOM, ROOM_TAB.CLIMATE, ROOM_TAB.MUSIC]);
  });
});
