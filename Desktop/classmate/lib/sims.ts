export interface SimDef {
  id: string;
  title: string;
  category: string;
  icon: string;
  params: ParamDef[];
  formulaKey: string;
}

interface ParamDef {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  default: number;
}

export const sims: SimDef[] = [
  {
    id: "projectile",
    title: "Projectile Motion",
    category: "Mechanics",
    icon: "🎯",
    formulaKey: "R = v² sin(2θ) / g",
    params: [
      { key: "v0", label: "Initial Speed", min: 1, max: 60, step: 1, unit: "m/s", default: 20 },
      { key: "angle", label: "Launch Angle", min: 1, max: 89, step: 1, unit: "°", default: 45 },
      { key: "y0", label: "Initial Height", min: 0, max: 50, step: 1, unit: "m", default: 0 },
      { key: "g", label: "Gravity", min: 1, max: 20, step: 0.1, unit: "m/s²", default: 9.81 },
    ],
  },
  {
    id: "shm",
    title: "Simple Harmonic Motion",
    category: "Mechanics",
    icon: "🔄",
    formulaKey: "x(t) = A cos(ωt + φ)",
    params: [
      { key: "amplitude", label: "Amplitude", min: 0.2, max: 3, step: 0.1, unit: "m", default: 1 },
      { key: "mass", label: "Mass", min: 0.1, max: 5, step: 0.1, unit: "kg", default: 1 },
      { key: "springConst", label: "Spring Constant", min: 1, max: 50, step: 0.5, unit: "N/m", default: 10 },
    ],
  },
  {
    id: "pendulum",
    title: "Simple Pendulum",
    category: "Mechanics",
    icon: "⏲️",
    formulaKey: "T = 2π√(L/g)",
    params: [
      { key: "length", label: "Length", min: 0.1, max: 5, step: 0.05, unit: "m", default: 1 },
      { key: "angle0", label: "Initial Angle", min: 1, max: 45, step: 1, unit: "°", default: 20 },
      { key: "g", label: "Gravity", min: 1, max: 20, step: 0.1, unit: "m/s²", default: 9.8 },
    ],
  },
  {
    id: "spring-mass",
    title: "Spring-Mass System",
    category: "Mechanics",
    icon: "🪗",
    formulaKey: "ω = √(k/m), T = 2π/ω",
    params: [
      { key: "mass", label: "Mass", min: 0.1, max: 10, step: 0.1, unit: "kg", default: 2 },
      { key: "k", label: "Spring Constant", min: 1, max: 100, step: 1, unit: "N/m", default: 20 },
      { key: "x0", label: "Initial Displacement", min: 0.1, max: 3, step: 0.1, unit: "m", default: 0.5 },
    ],
  },
  {
    id: "circuits",
    title: "Electric Circuits",
    category: "Electromagnetism",
    icon: "⚡",
    formulaKey: "V = IR, Rₛ = ΣRᵢ",
    params: [
      { key: "voltage", label: "Voltage", min: 1, max: 24, step: 0.5, unit: "V", default: 9 },
      { key: "r1", label: "Resistor 1", min: 1, max: 500, step: 1, unit: "Ω", default: 100 },
      { key: "r2", label: "Resistor 2", min: 1, max: 500, step: 1, unit: "Ω", default: 220 },
      { key: "mode", label: "Circuit (0=series,1=parallel)", min: 0, max: 1, step: 1, unit: "", default: 0 },
    ],
  },
  {
    id: "waves",
    title: "Waves & Interference",
    category: "Waves",
    icon: "🌊",
    formulaKey: "v = fλ, y = A sin(kx − ωt)",
    params: [
      { key: "amplitude", label: "Amplitude", min: 0.1, max: 3, step: 0.1, unit: "m", default: 1 },
      { key: "frequency", label: "Frequency", min: 0.5, max: 10, step: 0.1, unit: "Hz", default: 2 },
      { key: "wavelength", label: "Wavelength", min: 0.5, max: 8, step: 0.1, unit: "m", default: 4 },
    ],
  },
  {
    id: "optics",
    title: "Lens & Mirror Optics",
    category: "Optics",
    icon: "🔍",
    formulaKey: "1/f = 1/u + 1/v",
    params: [
      { key: "focalLength", label: "Focal Length", min: 5, max: 60, step: 0.5, unit: "cm", default: 15 },
      { key: "objectDist", label: "Object Distance", min: 5, max: 120, step: 1, unit: "cm", default: 40 },
      { key: "lensType", label: "Type (1=convex, -1=concave)", min: -1, max: 1, step: 2, unit: "", default: 1 },
    ],
  },
  {
    id: "freefall",
    title: "Free Fall",
    category: "Mechanics",
    icon: "⬇️",
    formulaKey: "h = ½gt², v = gt",
    params: [
      { key: "height", label: "Drop Height", min: 1, max: 200, step: 1, unit: "m", default: 50 },
      { key: "g", label: "Gravity", min: 1, max: 20, step: 0.1, unit: "m/s²", default: 9.8 },
    ],
  },
  {
    id: "ohms-law",
    title: "Ohm's Law Explorer",
    category: "Electromagnetism",
    icon: "⚛️",
    formulaKey: "V = IR, P = VI",
    params: [
      { key: "voltage", label: "Voltage (V)", min: 0.5, max: 24, step: 0.5, unit: "V", default: 12 },
      { key: "resistance", label: "Resistance (R)", min: 1, max: 500, step: 1, unit: "Ω", default: 100 },
    ],
  },
  {
    id: "graphing",
    title: "Graphing Calculator",
    category: "Mathematics",
    icon: "📈",
    formulaKey: "y = f(x)",
    params: [
      { key: "expression", label: "Function (e.g. x**2, sin,x)", min: 0, max: 1, step: 1, unit: "", default: 0 },
      { key: "xMin", label: "X Min", min: -20, max: 0, step: 1, unit: "", default: -5 },
      { key: "xMax", label: "X Max", min: 1, max: 20, step: 1, unit: "", default: 5 },
    ],
  },
];

export function compute(id: string, params: Record<string, number>): Record<string, number> {
  const result: Record<string, number> = {};
  switch (id) {
    case "projectile": {
      const v0 = params.v0 ?? 20;
      const angle = (params.angle ?? 45) * Math.PI / 180;
      const y0 = params.y0 ?? 0;
      const g = params.g ?? 9.8;
      const vx = v0 * Math.cos(angle);
      const vy = v0 * Math.sin(angle);
      result.range = ((vx * (vy + Math.sqrt(vy * vy + 2 * g * y0))) / g);
      result.maxHeight = (vy * vy) / (2 * g) + y0;
      result.timeOfFlight = (vy + Math.sqrt(vy * vy + 2 * g * y0)) / g;
      result.vx = vx;
      result.vy0 = vy;
      break;
    }
    case "shm": {
      const A = params.amplitude ?? 1;
      const m = params.mass ?? 1;
      const k = params.springConst ?? 5;
      const omega = Math.sqrt(k / m);
      result.omega = omega;
      result.period = (2 * Math.PI) / omega;
      result.frequency = omega / (2 * Math.PI);
      result.maxV = A * omega;
      result.maxAcc = A * omega * omega;
      break;
    }
    case "pendulum": {
      const L = params.length ?? 1;
      const g = params.g ?? 9.8;
      const T = 2 * Math.PI * Math.sqrt(L / g);
      result.T = T;
      result.freq = 1 / T;
      result.omega = Math.sqrt(g / L);
      break;
    }
    case "spring-mass": {
      const m = params.mass ?? 2;
      const k = params.k ?? 20;
      const x0 = params.x0 ?? 0.5;
      const omega = Math.sqrt(k / m);
      result.omega = omega;
      result.T = (2 * Math.PI) / omega;
      result.freq = omega / (2 * Math.PI);
      result.maxV = x0 * omega;
      result.potentialE = 0.5 * k * x0 * x0;
      break;
    }
    case "circuits": {
      const V = params.voltage ?? 9;
      const r1 = params.r1 ?? 100;
      const r2 = params.r2 ?? 220;
      const mode = Math.round(params.mode ?? 0);
      if (mode === 0) {
        result.req = r1 + r2;
      } else {
        result.req = (r1 * r2) / (r1 + r2);
      }
      result.current = V / result.req;
      result.voltage = V;
      result.power = V * result.current;
      break;
    }
    case "waves": {
      const A = params.amplitude ?? 1;
      const f = params.frequency ?? 2;
      const lambda = params.wavelength ?? 4;
      result.velocity = f * lambda;
      result.omega = 2 * Math.PI * f;
      result.k = 2 * Math.PI / lambda;
      result.amplitude = A;
      break;
    }
case "optics": {
        const f = params.focalLength ?? 15;
        const u = params.objectDist ?? 40;
        const lens = params.lensType ?? 1;
        const signedF = lens * f;
        const v = (signedF * u) / (u - signedF);
        result.imageDist = v;
        result.magnification = -v / u;
        result.imageHeight = Math.abs(result.magnification * 5);
        result.imageType = v > 0 ? 1 : 0;
        break;
      }
case "freefall": {
        const h = params.height ?? 50;
        const g = params.g ?? 9.8;
        const tt = Math.sqrt((2 * h) / g);
        result.fallTime = tt;
        result.finalV = g * tt;
        break;
      }
    case "ohms-law": {
        const V = params.voltage ?? 12;
        const R = params.resistance ?? 100;
        result.current = V / R;
        result.power = V * (V / R);
        break;
      }
    default:
      break;
  }
  return result;
}