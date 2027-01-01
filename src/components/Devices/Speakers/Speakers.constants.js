export const SPEAKERS_VIEW = {
  LIST: "list",
  PLAYER: "player",
  LIBRARY: "library",
};

export const SPEAKERS_TRANSITION = {
  FORWARD: "speakers-forward",
  BACK: "speakers-back",
};

/** Music Assistant players shown on the dashboards, in Stue list order. */
export const MUSIC_ASSISTANT_SPEAKERS = [
  { id: "RINCON_C438750F47E601400", name: "Kjøkken" },
  {
    id: "wiim_uuid:FF280012-D7DF-61F0-6082-5951FF280012",
    name: "Fabians Høyttaler",
  },
  { id: "RINCON_542A1B9812C201400", name: "Stue" },
  { id: "RINCON_48A6B80B1E1001400", name: "Loft" },
  { id: "ap867104ca02b7", name: "Adrians Høyttaler" },
  { id: "ap5ef84a48d80e", name: "Hovedbad" },
];

export const KITCHEN_SPEAKER_ID = MUSIC_ASSISTANT_SPEAKERS[0].id;

export const SPEAKER_LIST_ORDER = MUSIC_ASSISTANT_SPEAKERS.map(
  (speaker) => speaker.id
);

export const FABIAN_SPEAKER_ID = MUSIC_ASSISTANT_SPEAKERS[1].id;
export const ADRIAN_SPEAKER_ID = MUSIC_ASSISTANT_SPEAKERS[4].id;
export const HOVEDBAD_SPEAKER_ID = MUSIC_ASSISTANT_SPEAKERS[5].id;
