export const SLOT = {
  width: 0.8,
  depth: 1.2,
  height: 0.18,
  margin: 0.012,
};

export const RACK_CHASSIS = {
  paddingX: 0.06,
  paddingZ: 0.06,
  baseHeight: 0.18,
  topHeight: 0.1,
};

export function slotPosition(
  rackPositionX: number,
  rackPositionZ: number,
  slotIndex: number,
): [number, number, number] {
  return [
    rackPositionX,
    RACK_CHASSIS.baseHeight + SLOT.height / 2 + slotIndex * SLOT.height,
    rackPositionZ,
  ];
}

export function rackChassisGeometry(rackUnits: number): {
  width: number;
  depth: number;
  height: number;
} {
  return {
    width: SLOT.width + RACK_CHASSIS.paddingX * 2,
    depth: SLOT.depth + RACK_CHASSIS.paddingZ * 2,
    height:
      RACK_CHASSIS.baseHeight +
      SLOT.height * rackUnits +
      RACK_CHASSIS.topHeight,
  };
}
