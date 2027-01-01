export const getTransportControls = (speaker) => {
  if (!speaker) {
    return {
      pending: true,
      showShuffle: false,
      showRepeat: false,
      showPrev: true,
      showNext: true,
      isPlaying: false,
    };
  }

  return {
    pending: false,
    showShuffle: speaker.canShuffle !== false,
    showRepeat: speaker.canRepeat !== false,
    showPrev: speaker.canPrev !== false,
    showNext: speaker.canNext !== false,
    isPlaying: Boolean(speaker.playing),
  };
};
