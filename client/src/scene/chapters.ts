import * as THREE from 'three';

export * from './roleChaptersData';

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308
    ? clamped * 12.92
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

function rgbToOklab(r: number, g: number, b: number): [number, number, number] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
}

function oklabToColor(L: number, a: number, b: number, target: THREE.Color): THREE.Color {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);

  const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  target.setRGB(linearToSrgb(lr), linearToSrgb(lg), linearToSrgb(lb));
  return target;
}

export function lerpColorOklab(
  fromHex: string,
  toHex: string,
  t: number,
  out: THREE.Color,
  scratchA = new THREE.Color(),
  scratchB = new THREE.Color()
): THREE.Color {
  scratchA.set(fromHex);
  scratchB.set(toHex);
  const [L1, a1, b1] = rgbToOklab(scratchA.r, scratchA.g, scratchA.b);
  const [L2, a2, b2] = rgbToOklab(scratchB.r, scratchB.g, scratchB.b);
  const s = THREE.MathUtils.smoothstep(Math.max(0, Math.min(1, t)), 0, 1);
  return oklabToColor(
    L1 + (L2 - L1) * s,
    a1 + (a2 - a1) * s,
    b1 + (b2 - b1) * s,
    out
  );
}

export interface AtmosphereState {
  skyTop: THREE.Color;
  skyHorizon: THREE.Color;
  dirColor: THREE.Color;
  dirIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  exposure: number;
  roofCircuitOpacity: number;
}

const MOOD_PRESETS = {
  problem: {
    skyTop: '#111822',
    skyHorizon: '#2a333f',
    dirColor: '#d9e3f0',
    dirIntensity: 1.05,
    hemiSky: '#687990',
    hemiGround: '#1a2029',
    hemiIntensity: 0.62,
    exposure: 0.9
  },
  daylight: {
    skyTop: '#192331',
    skyHorizon: '#4c4944',
    dirColor: '#fff5e8',
    dirIntensity: 1.5,
    hemiSky: '#8fa0b5',
    hemiGround: '#2c2926',
    hemiIntensity: 0.78,
    exposure: 1.05
  },
  dusk: {
    skyTop: '#12151d',
    skyHorizon: '#3c2a1e',
    dirColor: '#ffd49c',
    dirIntensity: 1.12,
    hemiSky: '#5a5050',
    hemiGround: '#241a12',
    hemiIntensity: 0.68,
    exposure: 0.96
  }
} as const;

const _cA = new THREE.Color();
const _cB = new THREE.Color();

export function sampleAtmosphere(progress: number, out: AtmosphereState): AtmosphereState {
  const p = Math.max(0, Math.min(1, progress));

  if (p <= 0.22) {
    const t = p / 0.22;
    lerpColorOklab(MOOD_PRESETS.problem.skyTop, MOOD_PRESETS.daylight.skyTop, t, out.skyTop, _cA, _cB);
    lerpColorOklab(MOOD_PRESETS.problem.skyHorizon, MOOD_PRESETS.daylight.skyHorizon, t, out.skyHorizon, _cA, _cB);
    lerpColorOklab(MOOD_PRESETS.problem.dirColor, MOOD_PRESETS.daylight.dirColor, t, out.dirColor, _cA, _cB);
    lerpColorOklab(MOOD_PRESETS.problem.hemiSky, MOOD_PRESETS.daylight.hemiSky, t, out.hemiSky, _cA, _cB);
    lerpColorOklab(MOOD_PRESETS.problem.hemiGround, MOOD_PRESETS.daylight.hemiGround, t, out.hemiGround, _cA, _cB);
    const s = THREE.MathUtils.smoothstep(t, 0, 1);
    out.dirIntensity = THREE.MathUtils.lerp(MOOD_PRESETS.problem.dirIntensity, MOOD_PRESETS.daylight.dirIntensity, s);
    out.hemiIntensity = THREE.MathUtils.lerp(MOOD_PRESETS.problem.hemiIntensity, MOOD_PRESETS.daylight.hemiIntensity, s);
    out.exposure = THREE.MathUtils.lerp(MOOD_PRESETS.problem.exposure, MOOD_PRESETS.daylight.exposure, s);
    out.roofCircuitOpacity = 0;
    return out;
  }

  if (p < 0.82) {
    out.skyTop.set(MOOD_PRESETS.daylight.skyTop);
    out.skyHorizon.set(MOOD_PRESETS.daylight.skyHorizon);
    out.dirColor.set(MOOD_PRESETS.daylight.dirColor);
    out.hemiSky.set(MOOD_PRESETS.daylight.hemiSky);
    out.hemiGround.set(MOOD_PRESETS.daylight.hemiGround);
    out.dirIntensity = MOOD_PRESETS.daylight.dirIntensity;
    out.hemiIntensity = MOOD_PRESETS.daylight.hemiIntensity;
    out.exposure = MOOD_PRESETS.daylight.exposure;
    out.roofCircuitOpacity = 0;
    return out;
  }

  const t = (p - 0.82) / 0.18;
  lerpColorOklab(MOOD_PRESETS.daylight.skyTop, MOOD_PRESETS.dusk.skyTop, t, out.skyTop, _cA, _cB);
  lerpColorOklab(MOOD_PRESETS.daylight.skyHorizon, MOOD_PRESETS.dusk.skyHorizon, t, out.skyHorizon, _cA, _cB);
  lerpColorOklab(MOOD_PRESETS.daylight.dirColor, MOOD_PRESETS.dusk.dirColor, t, out.dirColor, _cA, _cB);
  lerpColorOklab(MOOD_PRESETS.daylight.hemiSky, MOOD_PRESETS.dusk.hemiSky, t, out.hemiSky, _cA, _cB);
  lerpColorOklab(MOOD_PRESETS.daylight.hemiGround, MOOD_PRESETS.dusk.hemiGround, t, out.hemiGround, _cA, _cB);
  const s = THREE.MathUtils.smoothstep(t, 0, 1);
  out.dirIntensity = THREE.MathUtils.lerp(MOOD_PRESETS.daylight.dirIntensity, MOOD_PRESETS.dusk.dirIntensity, s);
  out.hemiIntensity = THREE.MathUtils.lerp(MOOD_PRESETS.daylight.hemiIntensity, MOOD_PRESETS.dusk.hemiIntensity, s);
  out.exposure = THREE.MathUtils.lerp(MOOD_PRESETS.daylight.exposure, MOOD_PRESETS.dusk.exposure, s);
  out.roofCircuitOpacity = s;
  return out;
}
