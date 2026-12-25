import type { VehicleBuilder } from "./helpers";
import {
  buildBicycle,
  buildCityBus,
  buildElectricCar,
  buildHighSpeedTrain,
  buildPetrolCar,
  buildSteamLocomotive1804,
  buildVintageCar1886,
} from "./land";
import { buildContainerShip, buildFerry, buildPinisi, buildSubmarine } from "./sea";
import { buildHelicopter, buildHotAirBalloon, buildJetAirliner, buildPropellerPlane } from "./air";
import { buildMarsRover, buildRocket, buildSpaceShuttle, buildSpaceStation } from "./space";

export type { BuiltVehicle, VehicleBuilder } from "./helpers";

export const BUILDERS: Record<string, VehicleBuilder> = {
  bicycle: buildBicycle,
  "benz-1886": buildVintageCar1886,
  "petrol-car": buildPetrolCar,
  "electric-car": buildElectricCar,
  "city-bus": buildCityBus,
  "steam-1804": buildSteamLocomotive1804,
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
