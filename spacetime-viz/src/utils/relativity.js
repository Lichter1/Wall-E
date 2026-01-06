/**
 * Special and General Relativity Calculations
 * All calculations use natural units where c = 1
 */

// Constants
export const C = 1; // Speed of light in natural units
export const G = 1; // Gravitational constant in geometric units

/**
 * Calculate Lorentz factor (gamma)
 * @param {number} beta - Velocity as fraction of c (v/c)
 * @returns {number} Lorentz factor γ = 1/√(1-β²)
 */
export function lorentzFactor(beta) {
  if (Math.abs(beta) >= 1) {
    return Infinity;
  }
  // Use numerically stable formula for high velocities
  return 1 / Math.sqrt((1 - beta) * (1 + beta));
}

/**
 * Lorentz transformation from frame S to frame S'
 * @param {number} x - Position in frame S
 * @param {number} ct - Time coordinate in frame S
 * @param {number} beta - Relative velocity (v/c)
 * @returns {object} {x', ct'} coordinates in frame S'
 */
export function lorentzTransform(x, ct, beta) {
  const gamma = lorentzFactor(beta);
  return {
    xPrime: gamma * (x - beta * ct),
    ctPrime: gamma * (ct - beta * x)
  };
}

/**
 * Inverse Lorentz transformation from frame S' to frame S
 * @param {number} xPrime - Position in frame S'
 * @param {number} ctPrime - Time coordinate in frame S'
 * @param {number} beta - Relative velocity (v/c)
 * @returns {object} {x, ct} coordinates in frame S
 */
export function inverseLorentzTransform(xPrime, ctPrime, beta) {
  const gamma = lorentzFactor(beta);
  return {
    x: gamma * (xPrime + beta * ctPrime),
    ct: gamma * (ctPrime + beta * xPrime)
  };
}

/**
 * Calculate spacetime interval (invariant under Lorentz transformations)
 * @param {number} ct - Time coordinate
 * @param {number} x - Space coordinate
 * @returns {number} s² = (ct)² - x²
 */
export function spacetimeInterval(ct, x) {
  return ct * ct - x * x;
}

/**
 * Calculate proper time along a path
 * @param {Array} path - Array of {t, v} points where v is velocity
 * @returns {number} Proper time τ
 */
export function properTime(path) {
  let tau = 0;
  for (let i = 1; i < path.length; i++) {
    const dt = path[i].t - path[i - 1].t;
    const v = path[i].v;
    const beta = v / C;
    const gamma = lorentzFactor(beta);
    tau += dt / gamma;
  }
  return tau;
}

/**
 * Calculate time dilation factor
 * @param {number} beta - Velocity as fraction of c
 * @returns {number} Time dilation factor (moving clock / rest clock)
 */
export function timeDilation(beta) {
  return 1 / lorentzFactor(beta);
}

/**
 * Calculate length contraction factor
 * @param {number} beta - Velocity as fraction of c
 * @returns {number} Length contraction factor (moving length / rest length)
 */
export function lengthContraction(beta) {
  return 1 / lorentzFactor(beta);
}

/**
 * Calculate four-velocity components
 * @param {number} beta - Velocity as fraction of c
 * @returns {object} {u0, u1} four-velocity components
 */
export function fourVelocity(beta) {
  const gamma = lorentzFactor(beta);
  return {
    u0: gamma * C,      // Temporal component
    u1: gamma * beta * C // Spatial component
  };
}

/**
 * Calculate magnitude of four-velocity (should always equal c)
 * @param {number} u0 - Temporal component
 * @param {number} u1 - Spatial component
 * @returns {number} Magnitude (should be c)
 */
export function fourVelocityMagnitude(u0, u1) {
  return Math.sqrt(u0 * u0 - u1 * u1);
}

/**
 * Calculate angle of tilted axes in Minkowski diagram
 * @param {number} beta - Relative velocity
 * @returns {number} Angle in radians
 */
export function axisTiltAngle(beta) {
  return Math.atan(beta);
}

/**
 * Schwarzschild radius
 * @param {number} M - Mass in geometric units
 * @returns {number} Schwarzschild radius rs = 2GM/c²
 */
export function schwarzschildRadius(M) {
  return 2 * G * M / (C * C);
}

/**
 * Gravitational time dilation factor
 * @param {number} r - Radial coordinate
 * @param {number} M - Central mass
 * @returns {number} dτ/dt = √(1 - rs/r)
 */
export function gravitationalTimeDilation(r, M) {
  const rs = schwarzschildRadius(M);
  if (r <= rs) {
    return 0; // Inside event horizon
  }
  return Math.sqrt(1 - rs / r);
}

/**
 * Combined time dilation (SR + GR) for circular orbit
 * @param {number} r - Orbital radius
 * @param {number} M - Central mass
 * @returns {number} Combined time dilation factor
 */
export function combinedTimeDilation(r, M) {
  const rs = schwarzschildRadius(M);
  if (r <= rs) {
    return 0;
  }
  return Math.sqrt(1 - 3 * rs / (2 * r));
}

/**
 * Orbital velocity for circular orbit
 * @param {number} r - Orbital radius
 * @param {number} M - Central mass
 * @returns {number} Orbital velocity as fraction of c
 */
export function orbitalVelocity(r, M) {
  const rs = schwarzschildRadius(M);
  return Math.sqrt(rs / (2 * r));
}

/**
 * Proper radial distance in Schwarzschild geometry
 * @param {number} r1 - Starting radius
 * @param {number} r2 - Ending radius
 * @param {number} M - Central mass
 * @param {number} steps - Integration steps
 * @returns {number} Proper distance
 */
export function properRadialDistance(r1, r2, M, steps = 100) {
  const rs = schwarzschildRadius(M);
  const dr = (r2 - r1) / steps;
  let distance = 0;

  for (let i = 0; i < steps; i++) {
    const r = r1 + (i + 0.5) * dr;
    if (r > rs) {
      distance += dr / Math.sqrt(1 - rs / r);
    }
  }

  return distance;
}

/**
 * Flamm's paraboloid embedding function
 * @param {number} r - Radial coordinate
 * @param {number} M - Central mass
 * @returns {number} z-coordinate for embedding
 */
export function flammParaboloid(r, M) {
  const rs = schwarzschildRadius(M);
  if (r <= rs) {
    return 0;
  }
  return 2 * Math.sqrt(rs * (r - rs));
}

/**
 * Gravitational redshift factor
 * @param {number} rEmitter - Radius of emitter
 * @param {number} rObserver - Radius of observer
 * @param {number} M - Central mass
 * @returns {number} λ_observed / λ_emitted
 */
export function gravitationalRedshift(rEmitter, rObserver, M) {
  const rs = schwarzschildRadius(M);
  if (rEmitter <= rs || rObserver <= rs) {
    return Infinity;
  }
  return Math.sqrt((1 - rs / rEmitter) / (1 - rs / rObserver));
}

/**
 * Check if an interval is timelike, spacelike, or lightlike
 * @param {number} ct - Time coordinate difference
 * @param {number} x - Space coordinate difference
 * @returns {string} 'timelike', 'spacelike', or 'lightlike'
 */
export function intervalType(ct, x) {
  const s2 = spacetimeInterval(ct, x);
  if (Math.abs(s2) < 1e-10) {
    return 'lightlike';
  } else if (s2 > 0) {
    return 'timelike';
  } else {
    return 'spacelike';
  }
}

/**
 * Generate calibration hyperbola points
 * @param {number} k - Interval value
 * @param {number} samples - Number of points
 * @returns {Array} Array of {x, ct} points
 */
export function calibrationHyperbola(k, samples = 100) {
  const points = [];
  const sign = Math.sign(k);
  const absK = Math.abs(k);

  if (sign > 0) {
    // Timelike hyperbola: ct² - x² = k
    for (let i = 0; i < samples; i++) {
      const x = (i / samples) * 5 * Math.sqrt(absK) - 2.5 * Math.sqrt(absK);
      const ct = sign * Math.sqrt(absK + x * x);
      points.push({ x, ct });
    }
  } else {
    // Spacelike hyperbola: ct² - x² = -k
    for (let i = 0; i < samples; i++) {
      const ct = (i / samples) * 5 * Math.sqrt(absK) - 2.5 * Math.sqrt(absK);
      const x = Math.sqrt(absK + ct * ct);
      points.push({ x, ct });
    }
  }

  return points;
}
