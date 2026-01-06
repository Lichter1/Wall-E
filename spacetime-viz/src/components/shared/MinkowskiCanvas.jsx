import { useRef, useEffect, useCallback } from 'react';
import {
  spacetimeToCanvas,
  canvasToSpacetime,
  restFrameGrid,
  movingFrameGrid,
  lightConeLines,
  clipLine
} from '../../utils/coordinates';
import { calibrationHyperbola } from '../../utils/relativity';

/**
 * Reusable Minkowski diagram canvas component
 */
export default function MinkowskiCanvas({
  width = 600,
  height = 600,
  scale = 50,
  beta = 0,
  showRestGrid = true,
  showMovingGrid = true,
  showLightCone = true,
  showHyperbolas = false,
  events = [],
  worldlines = [],
  onCanvasClick = null,
  onEventDrag = null,
  gridSpacing = 1,
  className = ''
}) {
  const canvasRef = useRef(null);
  const draggedEventRef = useRef(null);
  const lastMousePosRef = useRef(null);

  const viewport = {
    width,
    height,
    scale,
    offsetX: 0,
    offsetY: 0
  };

  // Drawing functions
  const drawGrid = useCallback((ctx, viewport, beta, showRest, showMoving, spacing) => {
    // Draw rest frame grid
    if (showRest) {
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.3)';
      ctx.lineWidth = 1;

      const { verticalLines, horizontalLines } = restFrameGrid(viewport, spacing);

      verticalLines.forEach(line => {
        const start = spacetimeToCanvas(line.x1, line.ct1, viewport);
        const end = spacetimeToCanvas(line.x2, line.ct2, viewport);
        const clipped = clipLine(start.canvasX, start.canvasY, end.canvasX, end.canvasY, width, height);

        if (clipped) {
          ctx.beginPath();
          ctx.moveTo(clipped.x1, clipped.y1);
          ctx.lineTo(clipped.x2, clipped.y2);
          ctx.stroke();
        }
      });

      horizontalLines.forEach(line => {
        const start = spacetimeToCanvas(line.x1, line.ct1, viewport);
        const end = spacetimeToCanvas(line.x2, line.ct2, viewport);
        const clipped = clipLine(start.canvasX, start.canvasY, end.canvasX, end.canvasY, width, height);

        if (clipped) {
          ctx.beginPath();
          ctx.moveTo(clipped.x1, clipped.y1);
          ctx.lineTo(clipped.x2, clipped.y2);
          ctx.stroke();
        }
      });
    }

    // Draw moving frame grid
    if (showMoving && Math.abs(beta) > 0.01) {
      ctx.strokeStyle = 'rgba(74, 158, 255, 0.4)';
      ctx.lineWidth = 1;

      const { xPrimeLines, tPrimeLines } = movingFrameGrid(viewport, beta, spacing);

      xPrimeLines.forEach(line => {
        const start = spacetimeToCanvas(line.x1, line.ct1, viewport);
        const end = spacetimeToCanvas(line.x2, line.ct2, viewport);
        const clipped = clipLine(start.canvasX, start.canvasY, end.canvasX, end.canvasY, width, height);

        if (clipped) {
          ctx.beginPath();
          ctx.moveTo(clipped.x1, clipped.y1);
          ctx.lineTo(clipped.x2, clipped.y2);
          ctx.stroke();
        }
      });

      tPrimeLines.forEach(line => {
        const start = spacetimeToCanvas(line.x1, line.ct1, viewport);
        const end = spacetimeToCanvas(line.x2, line.ct2, viewport);
        const clipped = clipLine(start.canvasX, start.canvasY, end.canvasX, end.canvasY, width, height);

        if (clipped) {
          ctx.beginPath();
          ctx.moveTo(clipped.x1, clipped.y1);
          ctx.lineTo(clipped.x2, clipped.y2);
          ctx.stroke();
        }
      });
    }
  }, [width, height]);

  const drawAxes = useCallback((ctx, viewport) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;

    // X-axis
    const xStart = spacetimeToCanvas(-100, 0, viewport);
    const xEnd = spacetimeToCanvas(100, 0, viewport);
    ctx.beginPath();
    ctx.moveTo(xStart.canvasX, xStart.canvasY);
    ctx.lineTo(xEnd.canvasX, xEnd.canvasY);
    ctx.stroke();

    // CT-axis (time)
    const ctStart = spacetimeToCanvas(0, -100, viewport);
    const ctEnd = spacetimeToCanvas(0, 100, viewport);
    ctx.beginPath();
    ctx.moveTo(ctStart.canvasX, ctStart.canvasY);
    ctx.lineTo(ctEnd.canvasX, ctEnd.canvasY);
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px monospace';
    ctx.fillText('x', width - 30, height / 2 - 10);
    ctx.fillText('ct', width / 2 + 10, 30);
  }, [width, height]);

  const drawLightCone = useCallback((ctx, viewport) => {
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);

    const origin = { x: 0, ct: 0 };
    const lines = lightConeLines(origin, viewport);

    lines.forEach(line => {
      const start = spacetimeToCanvas(line.x1, line.ct1, viewport);
      const end = spacetimeToCanvas(line.x2, line.ct2, viewport);
      const clipped = clipLine(start.canvasX, start.canvasY, end.canvasX, end.canvasY, width, height);

      if (clipped) {
        ctx.beginPath();
        ctx.moveTo(clipped.x1, clipped.y1);
        ctx.lineTo(clipped.x2, clipped.y2);
        ctx.stroke();
      }
    });

    ctx.setLineDash([]);

    // Add labels for light cone regions
    ctx.font = '12px monospace';
    ctx.fillStyle = 'rgba(255, 215, 0, 0.6)';
    ctx.fillText('Future', width / 2 - 25, 50);
    ctx.fillText('Past', width / 2 - 20, height - 40);
    ctx.fillStyle = 'rgba(255, 100, 100, 0.6)';
    ctx.fillText('Elsewhere', 50, height / 2 - 10);
  }, [width, height]);

  const drawCalibrationHyperbolas = useCallback((ctx, viewport) => {
    ctx.strokeStyle = 'rgba(157, 78, 221, 0.5)';
    ctx.lineWidth = 1;

    const kValues = [1, 4, 9, -1, -4, -9];

    kValues.forEach(k => {
      const points = calibrationHyperbola(k, 200);
      ctx.beginPath();

      let started = false;
      points.forEach(point => {
        const { canvasX, canvasY } = spacetimeToCanvas(point.x, point.ct, viewport);
        if (canvasX >= 0 && canvasX <= width && canvasY >= 0 && canvasY <= height) {
          if (!started) {
            ctx.moveTo(canvasX, canvasY);
            started = true;
          } else {
            ctx.lineTo(canvasX, canvasY);
          }
        }
      });

      ctx.stroke();

      // Draw negative branch for timelike hyperbolas
      if (k > 0) {
        ctx.beginPath();
        started = false;
        points.forEach(point => {
          const { canvasX, canvasY } = spacetimeToCanvas(point.x, -point.ct, viewport);
          if (canvasX >= 0 && canvasX <= width && canvasY >= 0 && canvasY <= height) {
            if (!started) {
              ctx.moveTo(canvasX, canvasY);
              started = true;
            } else {
              ctx.lineTo(canvasX, canvasY);
            }
          }
        });
        ctx.stroke();
      }

      // Draw other branch for spacelike hyperbolas
      if (k < 0) {
        ctx.beginPath();
        started = false;
        points.forEach(point => {
          const { canvasX, canvasY } = spacetimeToCanvas(-point.x, point.ct, viewport);
          if (canvasX >= 0 && canvasX <= width && canvasY >= 0 && canvasY <= height) {
            if (!started) {
              ctx.moveTo(canvasX, canvasY);
              started = true;
            } else {
              ctx.lineTo(canvasX, canvasY);
            }
          }
        });
        ctx.stroke();
      }
    });
  }, [width, height]);

  const drawEvents = useCallback((ctx, viewport, eventList) => {
    eventList.forEach((event, index) => {
      const { canvasX, canvasY } = spacetimeToCanvas(event.x, event.ct, viewport);

      // Draw event marker
      ctx.beginPath();
      ctx.arc(canvasX, canvasY, 6, 0, 2 * Math.PI);
      ctx.fillStyle = event.color || '#ff6b6b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw label
      if (event.label) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px monospace';
        ctx.fillText(event.label, canvasX + 10, canvasY - 10);
      }
    });
  }, []);

  const drawWorldlines = useCallback((ctx, viewport, worldlineList) => {
    worldlineList.forEach(worldline => {
      ctx.strokeStyle = worldline.color || '#4a9eff';
      ctx.lineWidth = worldline.width || 2;
      ctx.setLineDash(worldline.dashed ? [5, 5] : []);

      ctx.beginPath();
      let started = false;

      worldline.points.forEach(point => {
        const { canvasX, canvasY } = spacetimeToCanvas(point.x, point.ct, viewport);
        if (!started) {
          ctx.moveTo(canvasX, canvasY);
          started = true;
        } else {
          ctx.lineTo(canvasX, canvasY);
        }
      });

      ctx.stroke();
      ctx.setLineDash([]);

      // Draw label if provided
      if (worldline.label && worldline.points.length > 0) {
        const midpoint = worldline.points[Math.floor(worldline.points.length / 2)];
        const { canvasX, canvasY } = spacetimeToCanvas(midpoint.x, midpoint.ct, viewport);
        ctx.fillStyle = worldline.color || '#4a9eff';
        ctx.font = '11px monospace';
        ctx.fillText(worldline.label, canvasX + 8, canvasY);
      }
    });
  }, []);

  // Main draw function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    // Draw background
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    drawGrid(ctx, viewport, beta, showRestGrid, showMovingGrid, gridSpacing);

    // Draw calibration hyperbolas
    if (showHyperbolas) {
      drawCalibrationHyperbolas(ctx, viewport);
    }

    // Draw light cone
    if (showLightCone) {
      drawLightCone(ctx, viewport);
    }

    // Draw axes
    drawAxes(ctx, viewport);

    // Draw worldlines
    drawWorldlines(ctx, viewport, worldlines);

    // Draw events
    drawEvents(ctx, viewport, events);
  }, [
    width,
    height,
    beta,
    showRestGrid,
    showMovingGrid,
    showLightCone,
    showHyperbolas,
    events,
    worldlines,
    gridSpacing,
    drawGrid,
    drawAxes,
    drawLightCone,
    drawCalibrationHyperbolas,
    drawEvents,
    drawWorldlines
  ]);

  // Redraw when dependencies change
  useEffect(() => {
    draw();
  }, [draw]);

  // Mouse event handlers
  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;

    // Check if clicking on an event
    const clickedEvent = events.findIndex(event => {
      const eventPos = spacetimeToCanvas(event.x, event.ct, viewport);
      const dx = canvasX - eventPos.canvasX;
      const dy = canvasY - eventPos.canvasY;
      return Math.sqrt(dx * dx + dy * dy) < 10;
    });

    if (clickedEvent !== -1 && onEventDrag) {
      draggedEventRef.current = clickedEvent;
    }
  };

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;

    if (draggedEventRef.current !== null && onEventDrag) {
      const { x, ct } = canvasToSpacetime(canvasX, canvasY, viewport);
      onEventDrag(draggedEventRef.current, x, ct);
    }
  };

  const handleMouseUp = (e) => {
    if (draggedEventRef.current === null && onCanvasClick) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const canvasX = e.clientX - rect.left;
      const canvasY = e.clientY - rect.top;

      const { x, ct } = canvasToSpacetime(canvasX, canvasY, viewport);
      onCanvasClick(x, ct);
    }

    draggedEventRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className={`border-2 border-gray-700 rounded-lg cursor-crosshair ${className}`}
    />
  );
}
