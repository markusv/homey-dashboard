import { ETG_2_HEATPUMP_ID } from "../../../constants";
import { useGetDevice } from "../../../components/Devices/helpers/useGetDevice";
import { useMakeCapabilityInstance } from "../../../components/Devices/helpers/useMakeCapabilityInstance";
import { getDeviceById } from "../helpers/getDeviceById";

export const useOutdoorTemperature = (devices) => {
  const [device, setDevice] = useGetDevice(
    ETG_2_HEATPUMP_ID,
    getDeviceById(devices, ETG_2_HEATPUMP_ID)
  );
  useMakeCapabilityInstance(
    device,
    setDevice,
    "measure_temperature.outdoorTemperature"
  );

  const value =
    device?.capabilitiesObj?.["measure_temperature.outdoorTemperature"]?.value;
  return typeof value === "number" ? value : null;
};
