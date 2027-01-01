import { describe, expect, it } from "vitest";
import { getDeviceById } from "./getDeviceById";

describe("getDeviceById", () => {
  const heater = { id: "heater-1", name: "Panelovn" };

  it("reads a device from a Homey id map", () => {
    expect(getDeviceById({ "heater-1": heater }, "heater-1")).toBe(heater);
  });

  it("reads a device from an array", () => {
    expect(getDeviceById([heater], "heater-1")).toBe(heater);
  });

  it("returns undefined when the device is missing", () => {
    expect(getDeviceById({ "heater-1": heater }, "other")).toBeUndefined();
    expect(getDeviceById(undefined, "heater-1")).toBeUndefined();
  });
});
