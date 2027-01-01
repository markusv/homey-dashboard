import { useEffect, useRef, useState } from "react";
import { useDebounce } from "../../../../helpers/useDebounce";
import { sendMusicSpeakerCommand } from "../../Speakers/hooks/useMusicSpeakers";

export const useVolume = (speaker) => {
  const [volume, setVolume] = useState(speaker?.volume ?? 0);
  const debouncedVolume = useDebounce(volume, 750);
  const speakerRef = useRef(speaker);
  const userAdjusted = useRef(false);
  speakerRef.current = speaker;

  useEffect(() => {
    if (userAdjusted.current) return;
    setVolume(speaker?.volume ?? 0);
  }, [speaker?.id, speaker?.volume]);

  useEffect(() => {
    const current = speakerRef.current;
    if (!current?.id || !userAdjusted.current) return undefined;

    sendMusicSpeakerCommand(
      current.id,
      "volume",
      Number(debouncedVolume)
    ).catch(() => {});
    return undefined;
  }, [debouncedVolume]);

  return [
    volume,
    setVolume,
    (sliderEvent) => {
      sliderEvent.stopPropagation();
      userAdjusted.current = true;
      setVolume(sliderEvent.target.value);
    },
  ];
};
