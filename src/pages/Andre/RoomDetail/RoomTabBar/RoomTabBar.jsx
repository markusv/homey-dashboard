import React from "react";
import classNames from "classnames";
import { ROOM_TAB } from "../RoomDetail.constants";

export const RoomTabBar = ({
  tabs,
  activeTab,
  onChange,
  musicPlaying = false,
}) => (
  <nav className="andre-room-tabbar" aria-label="Romfaner">
    {tabs.map((tab) => {
      const selected = tab.id === activeTab;
      return (
        <button
          key={tab.id}
          type="button"
          className={classNames("andre-room-tab", {
            "andre-room-tab--active": selected,
          })}
          aria-current={selected ? "page" : undefined}
          onClick={() => onChange(tab.id)}
        >
          <sl-icon name={tab.icon} />
          <span>{tab.label}</span>
          {tab.id === ROOM_TAB.MUSIC && musicPlaying ? (
            <span className="andre-room-tab-dot" aria-hidden="true" />
          ) : null}
        </button>
      );
    })}
  </nav>
);
