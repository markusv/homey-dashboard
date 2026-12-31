export const SPEAKERS_VIEW = {
  LIST: "list",
  PLAYER: "player",
  LIBRARY: "library",
};

export const SPEAKERS_TRANSITION = {
  FORWARD: "speakers-forward",
  BACK: "speakers-back",
};

export const SPEAKER_KIND = {
  MUSIC_ASSISTANT: "music-assistant",
  OTHER: "other",
};

/** Homey device for the kitchen Music Assistant player. */
export const KITCHEN_SPEAKER_ID = "ae8381c7-e1e1-4635-b697-0efa8ff68718";

/** Stue list: only these Music Assistant speakers, in this order. */
export const SPEAKER_LIST_ORDER = [
  KITCHEN_SPEAKER_ID, // Kjøkken MA
  "1e988d65-cad6-4360-b13e-494786a69b94", // Fabians Høyttaler MA
  "17cb828e-43ac-4d37-80b3-0a8060d23815", // Stue MA
  "886fca5c-2136-43fc-8a5b-fa32c0d31dc0", // Loft MA
  "6852855c-2496-497b-85ac-016ab8779c32", // Adrians Høyttaler MA
  "31698ff3-5b05-4ef1-a535-5f1ae1d964ba", // Hovedbad MA
];
