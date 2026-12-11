const EYE_TURN = 540;
const BONE_TURN = 360;
const SPLIT = 0.75;

function segment(value: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (value - start) / (end - start)));
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

function easeOut(t: number) {
  return 1 - (1 - t) ** 3;
}

export function getSkullPose(loading: number) {
  const first = segment(loading, 0, SPLIT);
  const second = segment(loading, SPLIT, 1);
  const remaining = 1 - easeOut(first);

  return {
    eyeAngle: EYE_TURN * easeInOut(first) - EYE_TURN * easeInOut(second),
    boneDrop: remaining * 100,
    boneTurn: remaining * BONE_TURN
  };
}