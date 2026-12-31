import { ROOM_TAB } from "../RoomDetail/RoomDetail.constants";

export const getRoomTabs = (room) => {
  const tabs = [
    { id: ROOM_TAB.ROOM, label: "Rom", icon: "house" },
    { id: ROOM_TAB.CLIMATE, label: "Klima", icon: "thermometer-half" },
  ];

  if (room?.speakerDeviceId) {
    tabs.push({
      id: ROOM_TAB.MUSIC,
      label: "Musikk",
      icon: "music-note-beamed",
    });
  }

  return tabs;
};
