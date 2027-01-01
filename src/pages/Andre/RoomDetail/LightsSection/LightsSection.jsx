import React, { useEffect, useRef, useState } from "react";
import classNames from "classnames";
import { useDebouncedDim } from "../../hooks/useLiveRoomLights";
import { getLightGroupState } from "../../helpers/getLightGroupState";
import { getLightHueDegrees } from "../../helpers/lightColor";
import { COLOR_SWATCHES, WLED_LOOKS } from "./LightsSection.constants";

const LightGroupCard = ({
  title,
  lights,
  pending,
  showLooks = false,
  onOffOnly = false,
  wledLook,
  colorSelected = false,
  onToggle,
  onDim,
  onSelectColor,
  onLook,
}) => {
  const group = getLightGroupState(lights);
  const showDim = group.supportsDim && !onOffOnly;
  const showColorDot = group.supportsColor && !onOffOnly;
  const [localDim, setLocalDim, endDimDrag] = useDebouncedDim(
    group.dim,
    (value) => onDim(value, lights)
  );

  if (!lights.length) return null;

  const fill =
    group.color || "var(--andre-room-accent, var(--sl-color-primary-600))";
  const percent = Math.round(localDim * 100);

  const sliderStyle = {
    background: `linear-gradient(to right, ${fill} 0%, ${fill} ${percent}%, var(--sl-color-neutral-300) ${percent}%, var(--sl-color-neutral-300) 100%)`,
    ...(group.color ? { "--andre-dim-fill": group.color } : {}),
  };

  return (
    <section
      className={classNames("andre-section", {
        "andre-section--color-selected": colorSelected && showColorDot,
      })}
    >
      <h2 className="andre-section-title">{title}</h2>
      <div className="andre-light-hero">
        <button
          type="button"
          className={classNames("andre-light-power", {
            "andre-light-power--on": group.on,
          })}
          aria-pressed={group.on}
          aria-label={group.on ? `Slå av ${title}` : `Slå på ${title}`}
          disabled={pending}
          onClick={() => onToggle(lights)}
        >
          <sl-icon name="power" />
          <span>{group.on ? "På" : "Av"}</span>
        </button>
        <div className="andre-light-hero-copy">
          <div className="andre-light-hero-status">
            {group.on ? "På" : "Av"}
            {showDim ? ` · ${percent}%` : ""}
          </div>
          {(showDim || showColorDot) && (
            <div className="andre-dim-row">
              {showDim && (
                <div className="andre-dimmer andre-dimmer--hero">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={percent}
                    className="andre-dimmer-slider"
                    style={sliderStyle}
                    aria-label={`${title} lysstyrke`}
                    onChange={(event) => {
                      event.stopPropagation();
                      setLocalDim(Number(event.target.value) / 100);
                    }}
                    onPointerDown={(event) => event.stopPropagation()}
                    onPointerUp={endDimDrag}
                    onTouchEnd={endDimDrag}
                    onMouseUp={endDimDrag}
                  />
                </div>
              )}
              {showColorDot && (
                <button
                  type="button"
                  className={classNames("andre-light-color-dot", {
                    "andre-light-color-dot--selected": colorSelected,
                  })}
                  style={{ background: fill }}
                  aria-pressed={colorSelected}
                  aria-label={`Velg farge for ${title}`}
                  onClick={onSelectColor}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {showLooks && (
        <div
          className="andre-wled-looks"
          role="group"
          aria-label="Nanoleaf-uttrykk"
        >
          {WLED_LOOKS.map((look) => (
            <button
              key={look.id}
              type="button"
              className={classNames("andre-wled-look", {
                "andre-wled-look--active": wledLook === look.id,
              })}
              aria-pressed={wledLook === look.id}
              onClick={() => onLook(look.id)}
            >
              {look.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

const ColorPicker = ({ title, lights, onHue, onColor, onWhite }) => {
  const [localHue, setLocalHue] = useState(() => getLightHueDegrees(lights));
  const localHueRef = useRef(localHue);
  const hueDraggingRef = useRef(false);
  const hueCommitRef = useRef(false);

  useEffect(() => {
    if (hueDraggingRef.current) return;
    const nextHue = getLightHueDegrees(lights);
    localHueRef.current = nextHue;
    setLocalHue(nextHue);
  }, [lights]);

  const commitHue = () => {
    if (hueCommitRef.current) return;
    hueCommitRef.current = true;
    hueDraggingRef.current = false;
    onHue(localHueRef.current, lights);
  };

  return (
    <section className="andre-section">
      <h2 className="andre-section-title">{title}</h2>
      <div
        className="andre-light-color-swatches"
        role="group"
        aria-label="Faste farger"
      >
        {COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch.id}
            type="button"
            className="andre-light-color-swatch"
            style={{ background: swatch.color }}
            aria-label={swatch.label}
            onClick={() =>
              swatch.white ? onWhite(lights) : onColor(swatch.color, lights)
            }
          />
        ))}
      </div>
      <div className="andre-hue-row">
        <input
          type="range"
          min="0"
          max="360"
          value={localHue}
          className="andre-hue-slider"
          aria-label={`${title} farge`}
          onChange={(event) => {
            event.stopPropagation();
            const nextHue = Number(event.target.value);
            hueDraggingRef.current = true;
            hueCommitRef.current = false;
            localHueRef.current = nextHue;
            setLocalHue(nextHue);
          }}
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={commitHue}
          onTouchEnd={commitHue}
        />
        <button
          type="button"
          className="andre-white-chip"
          onClick={() => onWhite(lights)}
        >
          Hvit
        </button>
      </div>
    </section>
  );
};

export const LightsSection = ({ lightState, onOffOnly = false }) => {
  const {
    lights,
    groups,
    pending,
    wledLook,
    toggleLights,
    setDim,
    setColor,
    setHue,
    setWhite,
    setWledLook,
  } = lightState;
  const [selectedColorGroup, setSelectedColorGroup] = useState("all");

  if (!lights.length) return null;

  const colorGroups = groups.hasSplit
    ? [
        { id: "all", title: "Alt lys", lights: groups.all },
        { id: "ceiling", title: "Taklys", lights: groups.ceiling },
        { id: "nanoleaf", title: "Nanoleaf", lights: groups.wled },
      ]
    : [{ id: "all", title: "Lys", lights }];
  const selectedGroup =
    colorGroups.find((group) => group.id === selectedColorGroup) ||
    colorGroups[0];
  const showColorPicker =
    !onOffOnly &&
    colorGroups.some((group) => getLightGroupState(group.lights).supportsColor);
  const pickerTitle = groups.hasSplit
    ? `Farge · ${selectedGroup.title}`
    : "Farge";

  const cards = groups.hasSplit ? (
    <>
      <LightGroupCard
        title="Alt lys"
        lights={groups.all}
        pending={pending}
        onOffOnly={onOffOnly}
        colorSelected={selectedGroup.id === "all"}
        onToggle={toggleLights}
        onDim={setDim}
        onSelectColor={() => setSelectedColorGroup("all")}
      />
      <LightGroupCard
        title="Taklys"
        lights={groups.ceiling}
        pending={pending}
        onOffOnly={onOffOnly}
        colorSelected={selectedGroup.id === "ceiling"}
        onToggle={toggleLights}
        onDim={setDim}
        onSelectColor={() => setSelectedColorGroup("ceiling")}
      />
      <LightGroupCard
        title="Nanoleaf"
        lights={groups.wled}
        pending={pending}
        showLooks
        onOffOnly={onOffOnly}
        wledLook={wledLook}
        colorSelected={selectedGroup.id === "nanoleaf"}
        onToggle={toggleLights}
        onDim={setDim}
        onSelectColor={() => setSelectedColorGroup("nanoleaf")}
        onLook={setWledLook}
      />
    </>
  ) : (
    <LightGroupCard
      title="Lys"
      lights={lights}
      pending={pending}
      onOffOnly={onOffOnly}
      colorSelected
      onToggle={toggleLights}
      onDim={setDim}
      onSelectColor={() => setSelectedColorGroup("all")}
    />
  );

  return (
    <>
      {cards}
      {showColorPicker && (
        <ColorPicker
          title={pickerTitle}
          lights={selectedGroup.lights}
          onHue={setHue}
          onColor={setColor}
          onWhite={setWhite}
        />
      )}
    </>
  );
};
