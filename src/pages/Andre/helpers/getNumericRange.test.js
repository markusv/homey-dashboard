import { describe, expect, it } from "vitest";
import { getNumericRange } from "./getNumericRange";

describe("getNumericRange", () => {
  it("returns min and max from numeric points", () => {
    expect(getNumericRange([18.2, null, 17.1, 19.4])).toEqual({
      min: 17.1,
      max: 19.4,
    });
  });

  it("returns null when there are no numbers", () => {
    expect(getNumericRange([null, undefined])).toBeNull();
  });
});
