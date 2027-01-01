import { describe, expect, it } from "vitest";
import { getLightGroupDim, isLightGroupOn } from "./getLightGroupState";

describe("light group state", () => {
  it("is on when any available light is on", () => {
    expect(
      isLightGroupOn([
        {
          available: true,
          capabilities: ["onoff"],
          capabilitiesObj: { onoff: { value: false } },
        },
        {
          available: true,
          capabilities: ["onoff"],
          capabilitiesObj: { onoff: { value: true } },
        },
      ])
    ).toBe(true);
  });

  it("averages dim values", () => {
    expect(
      getLightGroupDim([
        {
          capabilities: ["dim"],
          capabilitiesObj: { dim: { value: 0.2 } },
        },
        {
          capabilities: ["dim"],
          capabilitiesObj: { dim: { value: 0.8 } },
        },
      ])
    ).toBe(0.5);
  });
});
