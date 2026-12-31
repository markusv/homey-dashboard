import React, {
  addTransitionType,
  startTransition,
  useState,
  ViewTransition,
} from "react";
import "@shoelace-style/shoelace/dist/themes/dark.css";
import { setBasePath } from "@shoelace-style/shoelace/dist/utilities/base-path";
import { useGetDevices } from "../../helpers/useGetDevices";
import { useGetZones } from "../../helpers/useGetZones";
import { useSetDocumentTitle } from "../../helpers/useSetDocumentTitle";
import { ROOM_NAV_TRANSITION } from "./Andre.constants";
import { rooms, overviewActions, roomThemes } from "./rooms.constants";
import { Clock } from "./Clock/Clock";
import { WeatherStrip } from "./WeatherStrip/WeatherStrip";
import { RoomCard } from "./RoomCard/RoomCard";
import { RoomDetail } from "./RoomDetail/RoomDetail";
import { OverviewActions } from "./OverviewActions/OverviewActions";
import "./Andre.css";

setBasePath(
  "https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.20.1/cdn/"
);

const roomNavTransition = {
  enter: {
    [ROOM_NAV_TRANSITION.FORWARD]: "andre-room-nav-enter-forward",
    [ROOM_NAV_TRANSITION.BACK]: "andre-room-nav-enter-back",
  },
  exit: {
    [ROOM_NAV_TRANSITION.FORWARD]: "andre-room-nav-exit-forward",
    [ROOM_NAV_TRANSITION.BACK]: "andre-room-nav-exit-back",
  },
};

export const Andre = () => {
  useSetDocumentTitle("Dashboard Risløkkveien 66c - 2. etasje");
  const [devices] = useGetDevices();
  const [zones] = useGetZones();
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId);
  const selectedTheme = selectedRoom ? roomThemes[selectedRoom.id] : undefined;

  const openRoom = (nextRoom) => {
    // Avoid aria-hidden warning: room card must not keep focus under a hidden ancestor.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    startTransition(() => {
      addTransitionType(ROOM_NAV_TRANSITION.FORWARD);
      setSelectedRoomId(nextRoom.id);
    });
  };

  const closeRoom = () => {
    startTransition(() => {
      addTransitionType(ROOM_NAV_TRANSITION.BACK);
      setSelectedRoomId(null);
    });
  };

  return (
    <div className="sl-theme-dark andre-shell">
      {/* Keep overview mounted so temperatures/lights stay warm when returning */}
      <ViewTransition {...roomNavTransition} default="none" update="none">
        <div
          className="andre-page andre-page--overview"
          hidden={Boolean(selectedRoom)}
          inert={selectedRoom ? true : undefined}
        >
          <Clock />
          <WeatherStrip />
          <div className="andre-overview-main">
            <section className="andre-room-grid" aria-label="Rom">
              {rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  devices={devices}
                  zones={zones}
                  onOpen={openRoom}
                />
              ))}
            </section>
            <OverviewActions actions={overviewActions} />
          </div>
        </div>
      </ViewTransition>

      {selectedRoom && (
        <ViewTransition {...roomNavTransition} default="none" update="none">
          <div
            className="andre-page andre-page--detail"
            style={{
              "--andre-room-accent": selectedTheme?.accent || "#a78bfa",
              ...(selectedTheme?.background
                ? { "--andre-room-bg": `url(${selectedTheme.background})` }
                : {}),
            }}
          >
            <RoomDetail
              room={selectedRoom}
              devices={devices}
              zones={zones}
              onBack={closeRoom}
            />
          </div>
        </ViewTransition>
      )}
    </div>
  );
};
