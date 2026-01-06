import { useEffect, useRef } from 'react';

/**
 * Animated clock component for visualizing time dilation
 */
export default function Clock({
  label,
  time,
  rate = 1,
  size = 80,
  color = '#4a9eff',
  showDigital = true
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 4;

    // Clear canvas
    ctx.clearRect(0, 0, size, size);

    // Draw clock circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw hour markers
    ctx.fillStyle = color;
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6 - Math.PI / 2;
      const x1 = centerX + Math.cos(angle) * radius * 0.85;
      const y1 = centerY + Math.sin(angle) * radius * 0.85;
      const x2 = centerX + Math.cos(angle) * radius * 0.95;
      const y2 = centerY + Math.sin(angle) * radius * 0.95;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Calculate hand angles
    const seconds = time % 60;
    const minutes = (time / 60) % 60;
    const hours = (time / 3600) % 12;

    const secondAngle = ((seconds * Math.PI) / 30) - Math.PI / 2;
    const minuteAngle = ((minutes * Math.PI) / 30) - Math.PI / 2;
    const hourAngle = ((hours * Math.PI) / 6) - Math.PI / 2;

    // Draw hour hand
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(hourAngle) * radius * 0.5,
      centerY + Math.sin(hourAngle) * radius * 0.5
    );
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw minute hand
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(minuteAngle) * radius * 0.7,
      centerY + Math.sin(minuteAngle) * radius * 0.7
    );
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw second hand
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(secondAngle) * radius * 0.85,
      centerY + Math.sin(secondAngle) * radius * 0.85
    );
    ctx.strokeStyle = rate < 1 ? '#ff6b6b' : color;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw center dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }, [time, size, color, rate]);

  const formatTime = (t) => {
    const hours = Math.floor(t / 3600);
    const minutes = Math.floor((t % 3600) / 60);
    const seconds = Math.floor(t % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center">
      {label && (
        <div className="text-sm font-medium text-gray-300 mb-2">
          {label}
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="clock-canvas"
      />

      {showDigital && (
        <div className="mt-2 font-mono text-sm" style={{ color }}>
          {formatTime(time)}
        </div>
      )}

      <div className="text-xs text-gray-500 mt-1">
        Rate: {rate.toFixed(3)}×
      </div>
    </div>
  );
}

/**
 * Light clock visualization (photon bouncing between mirrors)
 */
export function LightClock({ beta = 0, size = 100, isAnimating = false }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    const draw = () => {
      ctx.clearRect(0, 0, size, size * 1.5);

      const mirrorWidth = size * 0.6;
      const mirrorHeight = 3;
      const mirrorSeparation = size * 0.8;
      const centerX = size / 2;

      // Draw mirrors
      ctx.fillStyle = '#4a9eff';
      // Top mirror
      ctx.fillRect(
        centerX - mirrorWidth / 2,
        10,
        mirrorWidth,
        mirrorHeight
      );
      // Bottom mirror
      ctx.fillRect(
        centerX - mirrorWidth / 2,
        10 + mirrorSeparation,
        mirrorWidth,
        mirrorHeight
      );

      // Draw photon
      if (isAnimating) {
        phaseRef.current += 0.02;
        if (phaseRef.current > 1) phaseRef.current = 0;
      }

      const phase = phaseRef.current;
      const photonY = 10 + mirrorSeparation * phase;

      // In moving frame, photon appears to travel at an angle
      const horizontalOffset = beta * size * 0.3 * Math.sin(phase * Math.PI);

      ctx.beginPath();
      ctx.arc(centerX + horizontalOffset, photonY, 4, 0, 2 * Math.PI);
      ctx.fillStyle = '#ffd700';
      ctx.fill();

      // Draw photon trail
      if (beta > 0) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 20; i++) {
          const t = phase - i * 0.05;
          if (t < 0) continue;
          const y = 10 + mirrorSeparation * t;
          const x = centerX + beta * size * 0.3 * Math.sin(t * Math.PI);
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      if (isAnimating) {
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [beta, size, isAnimating]);

  return (
    <div className="flex flex-col items-center">
      <div className="text-sm font-medium text-gray-300 mb-2">
        Light Clock {beta > 0 ? '(Moving Frame)' : '(Rest Frame)'}
      </div>
      <canvas
        ref={canvasRef}
        width={size}
        height={size * 1.5}
        className="border border-gray-700 rounded"
      />
      {beta > 0 && (
        <div className="text-xs text-gray-500 mt-2">
          Photon path is longer → time dilates
        </div>
      )}
    </div>
  );
}
