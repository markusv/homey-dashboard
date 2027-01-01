import { describe, expect, it } from "vitest";
import { isWledDevice } from "./isWledDevice";

describe("isWledDevice", () => {
  it("detects WLED lights from capabilities", () => {
    expect(
      isWledDevice({
        capabilities: ["onoff", "dim", "wled_preset"],
      })
    ).toBe(true);
  });

  it("treats ordinary Hue lights as non-WLED", () => {
    expect(
      isWledDevice({
        capabilities: ["onoff", "dim", "light_hue"],
      })
    ).toBe(false);
  });
});
