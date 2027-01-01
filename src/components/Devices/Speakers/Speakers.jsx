import React from "react";
import { SpeakersFocus } from "./SpeakersFocus";
import { SpeakerIcon } from "./SpeakerIcon/SpeakerIcon";
import "./speakers.css";

export const Speakers = ({ onClick }) => {
  const onDeviceClick = () => {
    if (!onClick) return;
    onClick(
      {
        id: "speakers",
        render: (close) => {
          return <SpeakersFocus close={close} />;
        },
      },
      false
    );
  };

  return (
    <div className="device" onClick={onDeviceClick}>
      <div className="device-icon device-icon--glyph">
        <SpeakerIcon className="device-speaker-icon" />
      </div>
      <div className="device-content">Høyttalere</div>
    </div>
  );
};
