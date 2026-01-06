/**
 * Coordinate transformation utilities
 * Handles conversions between spacetime coordinates and canvas pixels
 */

/**
 * Convert spacetime coordinates to canvas coordinates
 * @param {number} x - Spatial coordinate
 * @param {number} ct - Time coordinate
 * @param {object} viewport - {width, height, scale, offsetX, offsetY}
 * @returns {object} {canvasX, canvasY} pixel coordinates
 */
export function spacetimeToCanvas(x, ct, viewport) {
  const { width, height, scale, offsetX = 0, offsetY = 0 } = viewport;

  // Canvas origin at center, y-axis points up
  const canvasX = width / 2 + (x + offsetX) * scale;
  const canvasY = height / 2 - (ct + offsetY) * scale; // Flip y-axis

  return { canvasX, canvasY };
}

/**
 * Convert canvas coordinates to spacetime coordinates
 * @param {number} canvasX - Canvas x pixel
 * @param {number} canvasY - Canvas y pixel
 * @param {object} viewport - {width, height, scale, offsetX, offsetY}
 * @returns {object} {x, ct} spacetime coordinates
 */
export function canvasToSpacetime(canvasX, canvasY, viewport) {
  const { width, height, scale, offsetX = 0, offsetY = 0 } = viewport;

  const x = (canvasX - width / 2) / scale - offsetX;
  const ct = -(canvasY - height / 2) / scale - offsetY; // Flip y-axis

  return { x, ct };
}

/**
 * Transform coordinates to moving frame S'
 * @param {number} x - x in frame S
 * @param {number} ct - ct in frame S
 * @param {number} beta - Relative velocity
 * @returns {object} {x, ct} in frame S' coordinate grid
 */
export function toMovingFrame(x, ct, beta) {
  const gamma = 1 / Math.sqrt(1 - beta * beta);
  return {
    x: gamma * (x - beta * ct),
    ct: gamma * (ct - beta * x)
  };
}

/**
 * Calculate grid lines for rest frame
 * @param {object} viewport - Viewport parameters
 * @param {number} spacing - Grid spacing in spacetime units
 * @returns {object} {verticalLines, horizontalLines} arrays of line endpoints
 */
export function restFrameGrid(viewport, spacing = 1) {
  const { width, height, scale } = viewport;

  // Determine extent in spacetime coordinates
  const xMin = -width / (2 * scale);
  const xMax = width / (2 * scale);
  const ctMin = -height / (2 * scale);
  const ctMax = height / (2 * scale);

  const verticalLines = [];
  const horizontalLines = [];

  // Vertical lines (constant x)
  for (let x = Math.floor(xMin / spacing) * spacing; x <= xMax; x += spacing) {
    verticalLines.push({
      x1: x, ct1: ctMin,
      x2: x, ct2: ctMax
    });
  }

  // Horizontal lines (constant ct)
  for (let ct = Math.floor(ctMin / spacing) * spacing; ct <= ctMax; ct += spacing) {
    horizontalLines.push({
      x1: xMin, ct1: ct,
      x2: xMax, ct2: ct
    });
  }

  return { verticalLines, horizontalLines };
}

/**
 * Calculate grid lines for moving frame S'
 * @param {object} viewport - Viewport parameters
 * @param {number} beta - Relative velocity
 * @param {number} spacing - Grid spacing in S' coordinates
 * @returns {object} {xPrimeLines, tPrimeLines} arrays of line endpoints in S frame
 */
export function movingFrameGrid(viewport, beta, spacing = 1) {
  const { width, height, scale } = viewport;
  const gamma = 1 / Math.sqrt(1 - beta * beta);

  const xMin = -width / (2 * scale);
  const xMax = width / (2 * scale);
  const ctMin = -height / (2 * scale);
  const ctMax = height / (2 * scale);

  const xPrimeLines = []; // Lines of constant x'
  const tPrimeLines = []; // Lines of constant t'

  // Lines of constant x' (worldlines of objects at rest in S')
  // x' = constant => x = x' + β·t (in S frame, these are tilted lines)
  for (let xp = Math.floor((xMin - beta * ctMax) / spacing) * spacing;
       xp <= (xMax - beta * ctMin);
       xp += spacing) {
    const x1 = gamma * (xp + beta * ctMin);
    const ct1 = ctMin;
    const x2 = gamma * (xp + beta * ctMax);
    const ct2 = ctMax;

    xPrimeLines.push({ x1, ct1, x2, ct2 });
  }

  // Lines of constant t' (surfaces of simultaneity in S')
  // t' = constant => t = t' + β·x (in S frame, these are tilted lines)
  for (let ctp = Math.floor((ctMin - beta * xMax) / spacing) * spacing;
       ctp <= (ctMax - beta * xMin);
       ctp += spacing) {
    const x1 = xMin;
    const ct1 = gamma * (ctp + beta * xMin);
    const x2 = xMax;
    const ct2 = gamma * (ctp + beta * xMax);

    tPrimeLines.push({ x1, ct1, x2, ct2 });
  }

  return { xPrimeLines, tPrimeLines };
}

/**
 * Generate light cone lines
 * @param {object} origin - {x, ct} origin point
 * @param {object} viewport - Viewport parameters
 * @returns {Array} Array of light cone lines
 */
export function lightConeLines(origin, viewport) {
  const { width, height, scale } = viewport;
  const { x: x0, ct: ct0 } = origin;

  const xMin = -width / (2 * scale);
  const xMax = width / (2 * scale);
  const ctMin = -height / (2 * scale);
  const ctMax = height / (2 * scale);

  const lines = [];

  // Future light cone: ct = ct0 + |x - x0|
  // Right branch: ct = ct0 + (x - x0)
  lines.push({
    x1: Math.max(xMin, x0 - (ctMax - ct0)),
    ct1: Math.min(ctMax, ct0 + (ctMax - ct0)),
    x2: Math.min(xMax, x0 + (ctMax - ct0)),
    ct2: ctMax,
    type: 'future-right'
  });

  // Left branch: ct = ct0 - (x - x0)
  lines.push({
    x1: Math.max(xMin, x0 - (ctMax - ct0)),
    ct1: ctMax,
    x2: Math.min(xMax, x0 + (ctMax - ct0)),
    ct2: Math.min(ctMax, ct0 + (ctMax - ct0)),
    type: 'future-left'
  });

  // Past light cone: ct = ct0 - |x - x0|
  // Right branch: ct = ct0 - (x - x0)
  lines.push({
    x1: Math.max(xMin, x0 - (ct0 - ctMin)),
    ct1: ctMin,
    x2: Math.min(xMax, x0 + (ct0 - ctMin)),
    ct2: Math.max(ctMin, ct0 - (ct0 - ctMin)),
    type: 'past-right'
  });

  // Left branch: ct = ct0 + (x - x0)
  lines.push({
    x1: Math.max(xMin, x0 - (ct0 - ctMin)),
    ct1: Math.max(ctMin, ct0 - (ct0 - ctMin)),
    x2: Math.min(xMax, x0 + (ct0 - ctMin)),
    ct2: ctMin,
    type: 'past-left'
  });

  return lines;
}

/**
 * Calculate viewport bounds to fit content
 * @param {Array} events - Array of {x, ct} events to fit
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @param {number} padding - Padding factor (e.g., 1.2 for 20% padding)
 * @returns {object} Viewport parameters
 */
export function fitToContent(events, width, height, padding = 1.2) {
  if (events.length === 0) {
    return {
      width,
      height,
      scale: 50,
      offsetX: 0,
      offsetY: 0
    };
  }

  const xValues = events.map(e => e.x);
  const ctValues = events.map(e => e.ct);

  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const ctMin = Math.min(...ctValues);
  const ctMax = Math.max(...ctValues);

  const xRange = (xMax - xMin) * padding;
  const ctRange = (ctMax - ctMin) * padding;

  const scaleX = xRange > 0 ? width / xRange : 50;
  const scaleY = ctRange > 0 ? height / ctRange : 50;
  const scale = Math.min(scaleX, scaleY);

  const offsetX = -(xMin + xMax) / 2;
  const offsetY = -(ctMin + ctMax) / 2;

  return {
    width,
    height,
    scale,
    offsetX,
    offsetY
  };
}

/**
 * Check if a point is within canvas bounds
 * @param {number} canvasX - Canvas x coordinate
 * @param {number} canvasY - Canvas y coordinate
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @returns {boolean} True if within bounds
 */
export function isInBounds(canvasX, canvasY, width, height) {
  return canvasX >= 0 && canvasX <= width && canvasY >= 0 && canvasY <= height;
}

/**
 * Clip line to canvas bounds using Cohen-Sutherland algorithm
 * @param {number} x1 - Start x
 * @param {number} y1 - Start y
 * @param {number} x2 - End x
 * @param {number} y2 - End y
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @returns {object|null} Clipped line {x1, y1, x2, y2} or null if outside
 */
export function clipLine(x1, y1, x2, y2, width, height) {
  const INSIDE = 0;
  const LEFT = 1;
  const RIGHT = 2;
  const BOTTOM = 4;
  const TOP = 8;

  const computeCode = (x, y) => {
    let code = INSIDE;
    if (x < 0) code |= LEFT;
    else if (x > width) code |= RIGHT;
    if (y < 0) code |= TOP;
    else if (y > height) code |= BOTTOM;
    return code;
  };

  let code1 = computeCode(x1, y1);
  let code2 = computeCode(x2, y2);
  let accept = false;

  while (true) {
    if (!(code1 | code2)) {
      accept = true;
      break;
    } else if (code1 & code2) {
      break;
    } else {
      let x, y;
      const codeOut = code1 ? code1 : code2;

      if (codeOut & TOP) {
        x = x1 + (x2 - x1) * (0 - y1) / (y2 - y1);
        y = 0;
      } else if (codeOut & BOTTOM) {
        x = x1 + (x2 - x1) * (height - y1) / (y2 - y1);
        y = height;
      } else if (codeOut & RIGHT) {
        y = y1 + (y2 - y1) * (width - x1) / (x2 - x1);
        x = width;
      } else {
        y = y1 + (y2 - y1) * (0 - x1) / (x2 - x1);
        x = 0;
      }

      if (codeOut === code1) {
        x1 = x;
        y1 = y;
        code1 = computeCode(x1, y1);
      } else {
        x2 = x;
        y2 = y;
        code2 = computeCode(x2, y2);
      }
    }
  }

  return accept ? { x1, y1, x2, y2 } : null;
}
