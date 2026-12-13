// 3D Highway geometry & landmark coordinates (driving toward -Z)
export const ROAD_WIDTH = 16.0;
export const HALF_ROAD_WIDTH = ROAD_WIDTH / 2.0;
export const LANE_OFFSET = 4.0;
export const MAX_TRACK_OFFSET = 9.0; // Asphalt + shoulder curb

export const METERS_PER_UNIT = 1.0; // 1 Three.js unit = 1 meter
export const START_LINE_Z = 0.0;
export const GAS_STATION_INTERVAL = 1800.0; // Every 1.8 km
export const GARAGE_FIRST_Z = -450.0;
export const GARAGE_INTERVAL = 1800.0; // Repair garage every 1.8 km
export const DEALERSHIP_FIRST_Z = -900.0;
export const DEALERSHIP_INTERVAL = 2200.0;
export const CROSSWALK_START_Z = -180.0;
export const CROSSWALK_INTERVAL = 360.0;

// Smooth endless curved highway centerline X(z)
export function getRoadCenterX(z) {
  const s = -z * 0.0045;
  return (
    Math.sin(s * 0.85) * 28.0 +
    Math.sin(s * 0.37 + 1.2) * 42.0 +
    Math.cos(s * 0.19) * 18.0
  );
}

// Derivative dX/dZ (note: driving forward is -Z)
export function getRoadSlope(z) {
  const eps = 0.5;
  return (getRoadCenterX(z + eps) - getRoadCenterX(z - eps)) / (2.0 * eps);
}

// Tangent vector pointing forward along -Z
export function getRoadTangent(z) {
  const dxDz = getRoadSlope(z);
  const vx = -dxDz;
  const vz = -1.0;
  const len = Math.hypot(vx, vz);
  return { x: vx / len, z: vz / len };
}

// Right-hand normal vector perpendicular to forward tangent
export function getRoadNormal(z) {
  const t = getRoadTangent(z);
  // Rotate (tx, tz) 90 deg clockwise in XZ plane -> (-tz, tx)
  return { x: -t.z, z: t.x };
}

export function getDistanceToCenter(x, z) {
  const cx = getRoadCenterX(z);
  const n = getRoadNormal(z);
  // Approximate lateral offset along normal
  return (x - cx) * n.x;
}

export function getGasStationZ(index) {
  return START_LINE_Z - index * GAS_STATION_INTERVAL;
}

export function getGarageZ(index) {
  return GARAGE_FIRST_Z - index * GARAGE_INTERVAL;
}

export function getDealershipZ(index) {
  return DEALERSHIP_FIRST_Z - index * DEALERSHIP_INTERVAL;
}

export function getCrosswalkZ(index) {
  return CROSSWALK_START_Z - index * CROSSWALK_INTERVAL;
}
