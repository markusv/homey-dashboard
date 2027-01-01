import React, {
  addTransitionType,
  startTransition,
  useMemo,
  useState,
  ViewTransition,
} from "react";
import { SlButton } from "@shoelace-style/shoelace/dist/react";
import { useMusicSpeaker } from "../../../components/Devices/Speakers/hooks/useMusicSpeakers";
import { useLiveRoomLights } from "../hooks/useLiveRoomLights";
import { useLiveRoomBlinds } from "../hooks/useLiveRoomBlinds";
import { useLiveAirQuality } from "../hooks/useLiveAirQuality";
import { getRoomTabs } from "../helpers/getRoomTabs";
import { FlowsSection } from "./FlowsSection/FlowsSection";
import { TemperatureSection } from "./TemperatureSection/TemperatureSection";
import { AirQualitySection } from "./AirQualitySection/AirQualitySection";
import { HeatPumpSection } from "./HeatPumpSection/HeatPumpSection";
import { HeaterSection } from "./HeaterSection/HeaterSection";
import { FloorHeatSection } from "./FloorHeatSection/FloorHeatSection";
import { ClimateSummary } from "./ClimateSummary/ClimateSummary";
import { LightsSection } from "./LightsSection/LightsSection";
import { MusicTab } from "./MusicTab/MusicTab";
import { RoomTabBar } from "./RoomTabBar/RoomTabBar";
import { ROOM_TAB, ROOM_TAB_TRANSITION } from "./RoomDetail.constants";
import { roomThemes } from "../rooms.constants";

const roomTabTransition = {
  enter: {
    [ROOM_TAB_TRANSITION.FORWARD]: "andre-room-tab-enter-forward",
    [ROOM_TAB_TRANSITION.BACK]: "andre-room-tab-enter-back",
  },
  exit: {
    [ROOM_TAB_TRANSITION.FORWARD]: "andre-room-tab-exit-forward",
    [ROOM_TAB_TRANSITION.BACK]: "andre-room-tab-exit-back",
  },
};

const tabIndex = (tabs, tabId) => tabs.findIndex((tab) => tab.id === tabId);

export const RoomDetail = ({ room, devices, zones, onBack }) => {
  const theme = roomThemes[room.id] || {};
  const accent = theme.accent || "#a78bfa";
  const tabs = useMemo(() => getRoomTabs(room), [room]);
  const [activeTab, setActiveTab] = useState(ROOM_TAB.ROOM);
  const [musicArtUrl, setMusicArtUrl] = useState();
  const lightState = useLiveRoomLights(devices, room, zones);
  const blindState = useLiveRoomBlinds(devices, room);
  const {
    deviceId: airQualityDeviceId,
    detailReadings,
    overallStatus,
  } = useLiveAirQuality(devices, room);
  const speaker = useMusicSpeaker(room.speakerDeviceId);
  const musicPlaying = speaker?.playing === true;
  const showMusicArt = activeTab === ROOM_TAB.MUSIC && Boolean(musicArtUrl);

  const changeTab = (nextTab) => {
    if (nextTab === activeTab) return;
    const direction =
      tabIndex(tabs, nextTab) > tabIndex(tabs, activeTab)
        ? ROOM_TAB_TRANSITION.FORWARD
        : ROOM_TAB_TRANSITION.BACK;
    startTransition(() => {
      addTransitionType(direction);
      setActiveTab(nextTab);
    });
  };

  return (
    <div
      className="andre-room-detail"
      style={{
        "--andre-room-accent": accent,
        ...(theme.background
          ? { "--andre-room-bg": `url(${theme.background})` }
          : {}),
        ...(showMusicArt ? { "--andre-music-art": `url(${musicArtUrl})` } : {}),
      }}
    >
      <div className="andre-room-detail-bg" aria-hidden="true" />
      {showMusicArt ? (
        <div className="andre-room-detail-art" aria-hidden="true" />
      ) : null}

      <header className="andre-room-detail-header">
        <SlButton
          size="large"
          className="andre-back-button"
          onClick={onBack}
          aria-label="Tilbake"
        >
          <sl-icon slot="prefix" name="arrow-left" />
          Tilbake
        </SlButton>
        <h1 className="andre-room-detail-title">{room.name}</h1>
      </header>

      <div className="andre-room-detail-body">
        <ViewTransition
          key={activeTab}
          {...roomTabTransition}
          default="none"
          update="none"
        >
          <div className="andre-room-tab-pane">
            {activeTab === ROOM_TAB.ROOM && (
              <>
                <FlowsSection
                  flows={room.flows}
                  vacuumDeviceId={room.vacuumDeviceId}
                  fanDeviceId={room.fanDeviceId}
                  lightState={lightState}
                  blindState={blindState}
                />
                <LightsSection
                  lightState={lightState}
                  onOffOnly={room.lightsOnOffOnly === true}
                />
              </>
            )}

            {activeTab === ROOM_TAB.CLIMATE && (
              <>
                {room.temperatureDeviceId && (
                  <ClimateSummary deviceId={room.temperatureDeviceId} />
                )}
                {room.heatPumpDeviceId && (
                  <HeatPumpSection deviceId={room.heatPumpDeviceId} />
                )}
                {room.heaterDeviceId && (
                  <HeaterSection deviceId={room.heaterDeviceId} />
                )}
                {room.floorHeatDeviceId && (
                  <FloorHeatSection
                    deviceId={room.floorHeatDeviceId}
                    title={room.floorHeatLabel || "Gulvvarme"}
                  />
                )}
                {room.temperatureDeviceId && (
                  <TemperatureSection
                    deviceId={room.temperatureDeviceId}
                    co2DeviceId={airQualityDeviceId}
                  />
                )}
                <AirQualitySection
                  readings={detailReadings}
                  overallStatus={overallStatus}
                />
              </>
            )}

            {activeTab === ROOM_TAB.MUSIC && room.speakerDeviceId && (
              <MusicTab
                deviceId={room.speakerDeviceId}
                onPlayerArtChange={setMusicArtUrl}
              />
            )}
          </div>
        </ViewTransition>
      </div>

      <RoomTabBar
        tabs={tabs}
        activeTab={activeTab}
        onChange={changeTab}
        musicPlaying={musicPlaying}
      />
    </div>
  );
};
