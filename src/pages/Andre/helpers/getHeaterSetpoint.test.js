import { describe, expect, it } from "vitest";
import { getHeaterSetpoint } from "./getHeaterSetpoint";

describe("getHeaterSetpoint", () => {
  it("uses the live target when Homey reports one", () => {
    expect(getHeaterSetpoint(21.5, 19.4)).toBe(21.5);
  });

  it("falls back to the rounded indoor temperature", () => {
    expect(getHeaterSetpoint(null, 19.4)).toBe(19.5);
  });

  it("falls back to 20 when no temperatures are available", () => {
    expect(getHeaterSetpoint(null, null)).toBe(20);
  });
});
