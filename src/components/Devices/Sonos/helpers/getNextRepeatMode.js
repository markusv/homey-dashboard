import { REPEAT_MODE } from "../SonosFocus.constants";

export const getNextRepeatMode = (repeatMode) => {
  if (repeatMode === REPEAT_MODE.ALL) return REPEAT_MODE.ONE;
  if (repeatMode === REPEAT_MODE.ONE) return REPEAT_MODE.OFF;
  return REPEAT_MODE.ALL;
};
