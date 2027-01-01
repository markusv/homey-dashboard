import React from "react";
import classNames from "classnames";
import { triggerFlow } from "../../../../components/Flows/helpers/triggerFlow";
import { useActionLock } from "../../hooks/useActionLock";
import { getHomey } from "../../../../helpers/getHomey";
import { useGetDevice } from "../../../../components/Devices/helpers/useGetDevice";
import { useMakeCapabilityInstance } from "../../../../components/Devices/helpers/useMakeCapabilityInstance";
import { updateCapabilityOnDevice } from "../../../../components/Devices/helpers/updateCapabolityOnDevice";
import { BlindIcon } from "../../common/BlindIcon/BlindIcon";
import { FanIcon } from "../../common/FanIcon/FanIcon";
import { VacuumIcon } from "../../../../components/Devices/Roborock/VacuumIcon/VacuumIcon";
import { getLightGroupState } from "../../helpers/getLightGroupState";

export const FlowsSection = ({
  flows = [],
  vacuumDeviceId,
  fanDeviceId,
  lightState,
  blindState,
}) => {
  const hasFlows = flows.length > 0;
  const hasVacuum = Boolean(vacuumDeviceId);
  const hasFan = Boolean(fanDeviceId);
  const hasLights = Boolean(lightState?.lights?.length);
  const hasBlinds = Boolean(blindState?.blinds?.length);
  if (!hasFlows && !hasVacuum && !hasFan && !hasLights && !hasBlinds) {
    return null;
  }

  return (
    <section className="andre-actions">
      <div className="andre-flows">
        {hasLights && <LightToggleButtons lightState={lightState} />}
        {hasFan && <FanToggleButton deviceId={fanDeviceId} />}
        {hasBlinds && <BlindButtons blindState={blindState} />}
        {flows.map((flow) => (
          <FlowButton key={flow.id} flow={flow} />
        ))}
        {hasVacuum && <VacuumStartButton deviceId={vacuumDeviceId} />}
      </div>
    </section>
  );
};

const SceneButton = ({
  icon,
  iconNode,
  label,
  onClick,
  pending = false,
  active = false,
  accent = null,
  ariaPressed,
}) => (
  <button
    type="button"
    className={classNames("andre-scene-button", {
      "andre-scene-button--pending": pending,
      "andre-scene-button--active": active,
      [`andre-scene-button--${accent}`]: Boolean(accent),
    })}
    aria-label={label}
    aria-pressed={ariaPressed}
    disabled={pending}
    onClick={(event) => {
      onClick?.(event);
      event.currentTarget.blur();
    }}
  >
    <span className="andre-scene-button-icon">
      {iconNode ?? <sl-icon name={icon} />}
    </span>
    <span className="andre-scene-button-label">{label}</span>
  </button>
);

const LightToggleButtons = ({ lightState }) => {
  const { groups, pending, toggleLights } = lightState;

  if (groups?.hasSplit) {
    return (
      <>
        <LightToggleButton
          lights={groups.ceiling}
          pending={pending}
          icon="lightbulb"
          onLabel="Taklys"
          offLabel="Taklys"
          onAria="Slå av taklys"
          offAria="Slå på taklys"
          onToggle={() => toggleLights(groups.ceiling)}
        />
        <LightToggleButton
          lights={groups.wled}
          pending={pending}
          icon="stars"
          onLabel="Nanoleaf"
          offLabel="Nanoleaf"
          onAria="Slå av Nanoleaf"
          offAria="Slå på Nanoleaf"
          onToggle={() => toggleLights(groups.wled)}
        />
      </>
    );
  }

  return (
    <LightToggleButton
      lights={lightState.lights}
      pending={pending}
      icon="lightbulb"
      onLabel="Lys på"
      offLabel="Lys av"
      onAria="Slå av lys"
      offAria="Slå på lys"
      onToggle={() => toggleLights()}
    />
  );
};

const LightToggleButton = ({
  lights,
  pending,
  icon,
  onLabel,
  offLabel,
  onAria,
  offAria,
  onToggle,
}) => {
  const on = getLightGroupState(lights).on;

  return (
    <button
      type="button"
      className={classNames("andre-scene-button", {
        "andre-scene-button--on": on,
        "andre-scene-button--off": !on,
        "andre-scene-button--pending": pending,
      })}
      aria-label={on ? onAria : offAria}
      aria-pressed={on}
      disabled={pending}
      onClick={onToggle}
    >
      <span className="andre-scene-button-icon">
        <sl-icon name={icon} />
      </span>
      <span className="andre-scene-button-label">
        {on ? onLabel : offLabel}
      </span>
    </button>
  );
};

const FanToggleButton = ({ deviceId }) => {
  const [device, setDevice] = useGetDevice(deviceId);
  useMakeCapabilityInstance(device, setDevice, "onoff");
  const [run, pending] = useActionLock();
  const on = device?.capabilitiesObj?.onoff?.value === true;

  const toggleFan = () =>
    run(async () => {
      if (!device?.id) return;
      const next = !on;
      setDevice((current) =>
        current ? updateCapabilityOnDevice(current, "onoff", next) : current
      );
      const homeyApi = await getHomey();
      await homeyApi.devices.setCapabilityValue({
        deviceId: device.id,
        capabilityId: "onoff",
        value: next,
      });
    });

  return (
    <button
      type="button"
      className={classNames("andre-scene-button", "andre-scene-button--fan", {
        "andre-scene-button--fan-on": on,
        "andre-scene-button--off": !on,
        "andre-scene-button--pending": pending,
      })}
      aria-label={on ? "Slå av vifte" : "Slå på vifte"}
      aria-pressed={on}
      disabled={pending}
      onClick={(event) => {
        toggleFan();
        event.currentTarget.blur();
      }}
    >
      <span className="andre-scene-button-icon">
        <FanIcon spinning={on} className="andre-fan-icon" />
      </span>
      <span className="andre-scene-button-label">
        {on ? "Vifte på" : "Vifte av"}
      </span>
    </button>
  );
};

const BlindButtons = ({ blindState }) => {
  const { pending, raiseBlinds, lowerBlinds } = blindState;

  return (
    <>
      <SceneButton
        iconNode={<BlindIcon direction="up" className="andre-blind-icon" />}
        label="Gardin opp"
        pending={pending}
        onClick={raiseBlinds}
      />
      <SceneButton
        iconNode={<BlindIcon direction="down" className="andre-blind-icon" />}
        label="Gardin ned"
        pending={pending}
        onClick={lowerBlinds}
      />
    </>
  );
};

const BLIND_FLOW_ICONS = new Set([
  "sun-shades",
  "blinds",
  "rullegardin",
  "gardin",
  "solskjerming",
]);

const FlowButton = ({ flow }) => {
  const [run, pending] = useActionLock();
  const iconName = flow.icon || "stars";
  const useBlindIcon = BLIND_FLOW_ICONS.has(iconName);

  return (
    <SceneButton
      icon={useBlindIcon ? undefined : iconName}
      iconNode={
        useBlindIcon ? <BlindIcon className="andre-blind-icon" /> : undefined
      }
      label={flow.label || "Handling"}
      pending={pending}
      onClick={() => run(() => triggerFlow(flow.id))}
    />
  );
};

const VacuumStartButton = ({ deviceId }) => {
  const [device, setDevice] = useGetDevice(deviceId);
  useMakeCapabilityInstance(device, setDevice, "is_cleaning");
  const [run, pending] = useActionLock();
  const isCleaning = device?.capabilitiesObj?.is_cleaning?.value === true;

  return (
    <SceneButton
      iconNode={<VacuumIcon className="andre-vacuum-icon" />}
      label={isCleaning ? "Støvsuger kjører" : "Start støvsuger"}
      pending={pending}
      active={isCleaning}
      accent="vacuum"
      ariaPressed={isCleaning}
      onClick={() =>
        run(async () => {
          if (!device?.id) return;
          const homeyApi = await getHomey();
          if (device.capabilities?.includes("clean_full")) {
            await homeyApi.devices.setCapabilityValue({
              deviceId: device.id,
              capabilityId: "clean_full",
              value: true,
            });
            return;
          }
          if (device.capabilities?.includes("onoff")) {
            await homeyApi.devices.setCapabilityValue({
              deviceId: device.id,
              capabilityId: "onoff",
              value: true,
            });
          }
        })
      }
    />
  );
};
