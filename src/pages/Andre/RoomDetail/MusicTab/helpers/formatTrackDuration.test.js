import { describe, expect, it } from "vitest";
import { formatTrackDuration } from "./formatTrackDuration";

describe("formatTrackDuration", () => {
  it("formats minutes and seconds", () => {
    expect(formatTrackDuration(164)).toBe("2:44");
    expect(formatTrackDuration(43)).toBe("0:43");
  });

  it("returns an empty string for missing values", () => {
    expect(formatTrackDuration(null)).toBe("");
    expect(formatTrackDuration(undefined)).toBe("");
  });
});
