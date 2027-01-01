export const getTransportControls = (speaker) => {
  if (!speaker) {
    return {
      pending: true,
      showShuffle: false,
      showPrev: true,
      showNext: true,
      isPlaying: false,
    };
  }

  return {
    pending: false,
    showShuffle: speaker.canShuffle !== false,
    showPrev: speaker.canPrev !== false,
    showNext: speaker.canNext !== false,
    isPlaying: Boolean(speaker.playing),
  };
};
