import { describe, expect, it } from "vitest";
import { getRoomLightGroups } from "./getRoomLightGroups";

describe("getRoomLightGroups", () => {
  it("splits ceiling lights from WLED lights", () => {
    const ceiling = {
      id: "tak",
      capabilities: ["onoff", "dim", "light_hue"],
    };
    const wled = {
      id: "wled",
      capabilities: ["onoff", "dim", "wled_preset"],
    };

    expect(getRoomLightGroups([ceiling, wled])).toEqual({
      all: [ceiling, wled],
      ceiling: [ceiling],
      wled: [wled],
      hasSplit: true,
    });
  });

  it("does not split rooms without WLED", () => {
    const ceiling = { id: "tak", capabilities: ["onoff", "dim"] };
    expect(getRoomLightGroups([ceiling]).hasSplit).toBe(false);
  });
});
