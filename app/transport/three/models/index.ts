import type { VehicleBuilder } from "./helpers";
import { buildBicycle, buildCityBus, buildElectricCar, buildHighSpeedTrain } from "./land";
import { buildContainerShip, buildFerry, buildPinisi, buildSubmarine } from "./sea";
import { buildHelicopter, buildHotAirBalloon, buildPropellerPlane } from "./air";
import { buildJetAirliner } from "./garuda";
import { buildMarsRover, buildRocket, buildSpaceShuttle, buildSpaceStation } from "./space";

export type { BuiltVehicle, VehicleBuilder } from "./helpers";

export const BUILDERS: Record<string, VehicleBuilder> = {
  bicycle: buildBicycle,
  "electric-car": buildElectricCar,
  "city-bus": buildCityBus,
  "high-speed-train": buildHighSpeedTrain,
  pinisi: buildPinisi,
  ferry: buildFerry,
  "container-ship": buildContainerShip,
  submarine: buildSubmarine,
  "hot-air-balloon": buildHotAirBalloon,
  "propeller-plane": buildPropellerPlane,
  helicopter: buildHelicopter,
  "jet-airliner": buildJetAirliner,
  rocket: buildRocket,
  "space-shuttle": buildSpaceShuttle,
  "space-station": buildSpaceStation,
  "mars-rover": buildMarsRover,
};
