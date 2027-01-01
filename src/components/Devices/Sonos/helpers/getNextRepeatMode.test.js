import { describe, expect, it } from "vitest";
import { REPEAT_MODE } from "../SonosFocus.constants";
import { getNextRepeatMode } from "./getNextRepeatMode";

describe("getNextRepeatMode", () => {
  it("cycles off to all, all to one, and one back to off", () => {
    expect(getNextRepeatMode(REPEAT_MODE.OFF)).toBe(REPEAT_MODE.ALL);
    expect(getNextRepeatMode(REPEAT_MODE.ALL)).toBe(REPEAT_MODE.ONE);
    expect(getNextRepeatMode(REPEAT_MODE.ONE)).toBe(REPEAT_MODE.OFF);
    expect(getNextRepeatMode(undefined)).toBe(REPEAT_MODE.ALL);
  });
});
