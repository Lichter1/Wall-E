/**
 * Geodesic calculations for General Relativity
 * Numerical integration of geodesic equations in Schwarzschild geometry
 */

import { schwarzschildRadius } from './relativity.js';

/**
 * Schwarzschild metric components
 * @param {number} r - Radial coordinate
 * @param {number} M - Central mass
 * @returns {object} Metric components {gtt, grr, gthth}
 */
export function schwarzschildMetric(r, M) {
  const rs = schwarzschildRadius(M);
  if (r <= rs) {
    return { gtt: 0, grr: Infinity, gthth: 0 };
  }

  return {
    gtt: -(1 - rs / r),
    grr: 1 / (1 - rs / r),
    gthth: r * r
  };
}

/**
 * Effective potential for radial motion in Schwarzschild geometry
 * @param {number} r - Radial coordinate
 * @param {number} L - Angular momentum per unit mass
 * @param {number} M - Central mass
 * @returns {number} Effective potential
 */
export function effectivePotential(r, L, M) {
  const rs = schwarzschildRadius(M);
  if (r <= rs) {
    return -Infinity;
  }

  return -(1 - rs / r) * (1 + L * L / (r * r));
}

/**
 * Compute geodesic trajectory using RK4 integration
 * For simplicity, we use conserved quantities (energy E and angular momentum L)
 * to reduce the problem to 2D (r, φ) motion
 *
 * @param {object} initial - {r, phi, vr, vphi, E, L} initial conditions
 * @param {number} M - Central mass
 * @param {number} tMax - Maximum proper time
 * @param {number} dt - Time step
 * @returns {Array} Array of {t, r, phi, vr, vphi} points
 */
export function computeGeodesic(initial, M, tMax = 100, dt = 0.1) {
  const rs = schwarzschildRadius(M);
  const trajectory = [];

  let { r, phi, vr, vphi, E, L } = initial;

  // If E and L not provided, compute from initial velocities
  if (E === undefined || L === undefined) {
    const metric = schwarzschildMetric(r, M);
    // For timelike geodesics: -gtt * (dt/dτ)² + grr * (dr/dτ)² + gthth * (dφ/dτ)² = -1
    // Conserved energy: E = -gtt * dt/dτ
    // Conserved angular momentum: L = gthth * dφ/dτ = r² * dφ/dτ

    L = r * r * vphi;

    // From normalization: -gtt * (dt/dτ)² + grr * vr² + r² * vphi² = -1
    // E² / gtt² = (-1 - grr * vr² - r² * vphi²) / gtt
    const normalizationFactor = 1 + metric.grr * vr * vr + metric.gthth * vphi * vphi;
    E = Math.sqrt((-metric.gtt) * normalizationFactor);
  }

  let t = 0;
  trajectory.push({ t, r, phi, vr, vphi });

  // RK4 integration
  while (t < tMax && r > rs * 1.01 && r < 1000) {
    // Derivatives for r and φ
    const dr_dtau = (r, L, E, M) => {
      const rs = schwarzschildRadius(M);
      const f = 1 - rs / r;
      // From E² = f² * (dt/dτ)² and L = r² * dφ/dτ
      // and normalization: -f * (dt/dτ)² + (dr/dτ)²/f + r² * (dφ/dτ)² = -1
      const term1 = E * E / f;
      const term2 = L * L / (r * r);
      const drdt_squared = f * (term1 - 1 - term2);

      if (drdt_squared < 0) {
        return 0; // Turning point
      }

      return Math.sign(vr) * Math.sqrt(drdt_squared);
    };

    const dphi_dtau = (r, L) => {
      return L / (r * r);
    };

    const dvr_dtau = (r, L, E, M) => {
      const rs = schwarzschildRadius(M);
      const f = 1 - rs / r;

      // Geodesic equation for r
      // d²r/dτ² = -Γʳ_μν * (dxμ/dτ) * (dxν/dτ)
      // Simplified using conserved quantities:
      const term1 = (rs / (2 * r * r)) * (E * E / f - 1);
      const term2 = L * L * (1 - rs / (2 * r)) / (r * r * r);

      return term1 - term2;
    };

    // RK4 steps
    const k1_r = dr_dtau(r, L, E, M);
    const k1_phi = dphi_dtau(r, L);
    const k1_vr = dvr_dtau(r, L, E, M);

    const k2_r = dr_dtau(r + k1_r * dt / 2, L, E, M);
    const k2_phi = dphi_dtau(r + k1_r * dt / 2, L);
    const k2_vr = dvr_dtau(r + k1_r * dt / 2, L, E, M);

    const k3_r = dr_dtau(r + k2_r * dt / 2, L, E, M);
    const k3_phi = dphi_dtau(r + k2_r * dt / 2, L);
    const k3_vr = dvr_dtau(r + k2_r * dt / 2, L, E, M);

    const k4_r = dr_dtau(r + k3_r * dt, L, E, M);
    const k4_phi = dphi_dtau(r + k3_r * dt, L);
    const k4_vr = dvr_dtau(r + k3_r * dt, L, E, M);

    r += (k1_r + 2 * k2_r + 2 * k3_r + k4_r) * dt / 6;
    phi += (k1_phi + 2 * k2_phi + 2 * k3_phi + k4_phi) * dt / 6;
    vr += (k1_vr + 2 * k2_vr + 2 * k3_vr + k4_vr) * dt / 6;
    vphi = dphi_dtau(r, L);

    t += dt;

    if (trajectory.length < 10000) {
      trajectory.push({ t, r, phi, vr, vphi });
    }
  }

  return trajectory;
}

/**
 * Compute circular orbit parameters
 * @param {number} r - Orbital radius
 * @param {number} M - Central mass
 * @returns {object} {vphi, E, L, period} orbital parameters
 */
export function circularOrbit(r, M) {
  const rs = schwarzschildRadius(M);

  if (r < 3 * rs) {
    return null; // Unstable or impossible
  }

  // For circular orbit: dr/dτ = 0 and d²r/dτ² = 0
  // This gives: vphi = √(M / r³) = √(rs / (2r³))
  const vphi = Math.sqrt(rs / (2 * r * r * r));
  const L = r * r * vphi;

  // Energy from normalization condition
  const f = 1 - rs / r;
  const E = Math.sqrt(f * (1 + L * L / (r * r)));

  // Orbital period (coordinate time for 2π rotation)
  const period = 2 * Math.PI * r / (vphi * r * r);

  return { vphi, E, L, period };
}

/**
 * Convert polar to Cartesian coordinates
 * @param {number} r - Radial coordinate
 * @param {number} phi - Angular coordinate
 * @returns {object} {x, y} Cartesian coordinates
 */
export function polarToCartesian(r, phi) {
  return {
    x: r * Math.cos(phi),
    y: r * Math.sin(phi)
  };
}

/**
 * Convert Cartesian to polar coordinates
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @returns {object} {r, phi} polar coordinates
 */
export function cartesianToPolar(x, y) {
  return {
    r: Math.sqrt(x * x + y * y),
    phi: Math.atan2(y, x)
  };
}

/**
 * Generate embedding surface for Flamm's paraboloid
 * @param {number} M - Central mass
 * @param {number} rMin - Minimum radius (should be > rs)
 * @param {number} rMax - Maximum radius
 * @param {number} samples - Number of radial samples
 * @returns {Array} Array of {r, z} points for the embedding
 */
export function flammEmbedding(M, rMin, rMax, samples = 100) {
  const rs = schwarzschildRadius(M);
  const points = [];

  for (let i = 0; i < samples; i++) {
    const r = rMin + (rMax - rMin) * i / (samples - 1);
    if (r > rs) {
      const z = 2 * Math.sqrt(rs * (r - rs));
      points.push({ r, z });
    }
  }

  return points;
}

/**
 * Generate 3D mesh for embedding surface
 * @param {number} M - Central mass
 * @param {number} rMin - Minimum radius
 * @param {number} rMax - Maximum radius
 * @param {number} radialSamples - Samples in radial direction
 * @param {number} angularSamples - Samples in angular direction
 * @returns {object} {vertices, indices} for Three.js geometry
 */
export function embeddingMesh(M, rMin, rMax, radialSamples = 50, angularSamples = 64) {
  const rs = schwarzschildRadius(M);
  const vertices = [];
  const indices = [];

  // Generate vertices
  for (let i = 0; i < radialSamples; i++) {
    const r = rMin + (rMax - rMin) * i / (radialSamples - 1);
    const z = r > rs ? 2 * Math.sqrt(rs * (r - rs)) : 0;

    for (let j = 0; j < angularSamples; j++) {
      const phi = (2 * Math.PI * j) / angularSamples;
      const x = r * Math.cos(phi);
      const y = r * Math.sin(phi);

      vertices.push(x, y, z);
    }
  }

  // Generate indices for triangles
  for (let i = 0; i < radialSamples - 1; i++) {
    for (let j = 0; j < angularSamples; j++) {
      const current = i * angularSamples + j;
      const next = i * angularSamples + ((j + 1) % angularSamples);
      const currentNext = (i + 1) * angularSamples + j;
      const nextNext = (i + 1) * angularSamples + ((j + 1) % angularSamples);

      // Two triangles per quad
      indices.push(current, next, currentNext);
      indices.push(next, nextNext, currentNext);
    }
  }

  return { vertices: new Float32Array(vertices), indices: new Uint32Array(indices) };
}

/**
 * Compute ISCO (Innermost Stable Circular Orbit) radius
 * @param {number} M - Central mass
 * @returns {number} ISCO radius (6M for Schwarzschild)
 */
export function iscoRadius(M) {
  const rs = schwarzschildRadius(M);
  return 3 * rs; // = 6M in geometric units
}

/**
 * Compute photon sphere radius
 * @param {number} M - Central mass
 * @returns {number} Photon sphere radius (3M for Schwarzschild)
 */
export function photonSphereRadius(M) {
  const rs = schwarzschildRadius(M);
  return 1.5 * rs; // = 3M in geometric units
}

/**
 * Check if orbit is stable
 * @param {number} r - Orbital radius
 * @param {number} M - Central mass
 * @returns {boolean} True if orbit is stable
 */
export function isOrbitStable(r, M) {
  const isco = iscoRadius(M);
  return r >= isco;
}
