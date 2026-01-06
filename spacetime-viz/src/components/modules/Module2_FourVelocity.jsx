import { useState, useRef, useEffect } from 'react';
import ControlSlider from '../shared/ControlSlider';
import EquationPanel from '../shared/EquationPanel';
import { fourVelocity, lorentzFactor, timeDilation } from '../../utils/relativity';
import { useOscillator } from '../../hooks/useAnimation';

export default function Module2_FourVelocity() {
  const [beta, setBeta] = useState(0);
  const [showComponents, setShowComponents] = useState(true);
  const canvasRef = useRef(null);
  const barChartRef = useRef(null);

  const { value: animatedBeta, isRunning, start: startAnimation, stop: stopAnimation } = useOscillator(0, 0.95, 4000);

  const currentBeta = isRunning ? animatedBeta : beta;

  // Calculate four-velocity components
  const { u0, u1 } = fourVelocity(currentBeta);
  const gamma = lorentzFactor(currentBeta);
  const properTimeRate = timeDilation(currentBeta);

  // Calculate percentage breakdown
  const totalSpeed = 1; // c in natural units
  const spatialFraction = Math.abs(currentBeta);
  const temporalFraction = properTimeRate;

  // Draw velocity circle diagram
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;

    ctx.clearRect(0, 0, width, height);

    // Draw background
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, width, height);

    // Draw axes
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, centerY);
    ctx.lineTo(width - 20, centerY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX, 20);
    ctx.lineTo(centerX, height - 20);
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px monospace';
    ctx.fillText('Spatial velocity (vₓ/c)', width - 150, centerY - 10);
    ctx.save();
    ctx.translate(centerX - 10, 50);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Temporal velocity (vₜ/c)', 0, 0);
    ctx.restore();

    // Draw the circle (magnitude = c)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw grid circles
    for (let r = radius / 4; r < radius; r += radius / 4) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Calculate four-velocity vector endpoint
    // u0 = γc (temporal), u1 = γv (spatial)
    // Normalize by c for visualization
    const spatialComponent = currentBeta * radius;
    const temporalComponent = -properTimeRate * radius; // Negative because canvas y-axis

    // Draw component vectors if enabled
    if (showComponents) {
      // Temporal component (vertical, green)
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(centerX, centerY + temporalComponent);
      ctx.strokeStyle = '#51cf66';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#51cf66';
      ctx.font = '12px monospace';
      ctx.fillText('vₜ', centerX + 10, centerY + temporalComponent / 2);

      // Spatial component (horizontal, blue)
      ctx.beginPath();
      ctx.moveTo(centerX, centerY + temporalComponent);
      ctx.lineTo(centerX + spatialComponent, centerY + temporalComponent);
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#4a9eff';
      ctx.fillText('vₓ', centerX + spatialComponent / 2, centerY + temporalComponent - 10);
    }

    // Draw four-velocity vector
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + spatialComponent, centerY + temporalComponent);
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw arrowhead
    const angle = Math.atan2(temporalComponent, spatialComponent);
    const arrowSize = 12;
    ctx.beginPath();
    ctx.moveTo(centerX + spatialComponent, centerY + temporalComponent);
    ctx.lineTo(
      centerX + spatialComponent - arrowSize * Math.cos(angle - Math.PI / 6),
      centerY + temporalComponent - arrowSize * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(centerX + spatialComponent, centerY + temporalComponent);
    ctx.lineTo(
      centerX + spatialComponent - arrowSize * Math.cos(angle + Math.PI / 6),
      centerY + temporalComponent - arrowSize * Math.sin(angle + Math.PI / 6)
    );
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw endpoint circle
    ctx.beginPath();
    ctx.arc(centerX + spatialComponent, centerY + temporalComponent, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#ff6b6b';
    ctx.fill();

    // Display magnitude
    const magnitude = Math.sqrt(spatialComponent * spatialComponent + temporalComponent * temporalComponent) / radius;
    ctx.fillStyle = '#ffd700';
    ctx.font = '16px monospace';
    ctx.fillText(`|u| = ${magnitude.toFixed(3)}c`, 20, height - 20);
    ctx.fillText('(Always = c!)', 20, height - 5);

  }, [currentBeta, showComponents, properTimeRate]);

  // Draw bar chart
  useEffect(() => {
    const canvas = barChartRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const barWidth = 60;
    const maxHeight = height - 60;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, width, height);

    // Time bar
    const timeBarHeight = properTimeRate * maxHeight;
    ctx.fillStyle = '#51cf66';
    ctx.fillRect(width / 4 - barWidth / 2, height - 40 - timeBarHeight, barWidth, timeBarHeight);

    // Space bar
    const spaceBarHeight = Math.abs(currentBeta) * maxHeight;
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(3 * width / 4 - barWidth / 2, height - 40 - spaceBarHeight, barWidth, spaceBarHeight);

    // Labels
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Through Time', width / 4, height - 20);
    ctx.fillText('Through Space', 3 * width / 4, height - 20);

    // Values
    ctx.fillStyle = '#51cf66';
    ctx.fillText(`${(properTimeRate * 100).toFixed(1)}%`, width / 4, height - 45 - timeBarHeight);

    ctx.fillStyle = '#4a9eff';
    ctx.fillText(`${(Math.abs(currentBeta) * 100).toFixed(1)}%`, 3 * width / 4, height - 45 - spaceBarHeight);

    // Baseline
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, height - 40);
    ctx.lineTo(width - 20, height - 40);
    ctx.stroke();

    ctx.textAlign = 'left';

  }, [currentBeta, properTimeRate]);

  // Generate intuitive statement
  const getIntuitiveStatement = () => {
    const timePct = (properTimeRate * 100).toFixed(0);
    const spacePct = (Math.abs(currentBeta) * 100).toFixed(0);

    if (currentBeta < 0.01) {
      return "You're moving 100% through time, 0% through space";
    } else if (currentBeta < 0.3) {
      return `${timePct}% of your motion is through time, ${spacePct}% through space`;
    } else if (currentBeta < 0.7) {
      return `Significant time dilation: only ${timePct}% through time`;
    } else {
      return `Extreme time dilation: just ${timePct}% through time!`;
    }
  };

  const equations = [
    {
      label: 'Four-Velocity Definition',
      formula: String.raw`u^\mu = \gamma(c, v_x, v_y, v_z)`,
      description: 'In 1+1D: u = γ(c, v)',
      values: [
        { name: 'γ', value: gamma.toFixed(3) },
        { name: 'v', value: `${currentBeta.toFixed(3)}c` }
      ]
    },
    {
      label: 'Four-Velocity Components',
      formula: String.raw`\begin{aligned}
u^0 &= \gamma c \quad \text{(temporal)} \\
u^1 &= \gamma v \quad \text{(spatial)}
\end{aligned}`,
      values: [
        { name: 'u⁰', value: u0.toFixed(3) },
        { name: 'u¹', value: u1.toFixed(3) }
      ]
    },
    {
      label: 'Magnitude (Invariant!)',
      formula: String.raw`|u|^2 = u_\mu u^\mu = \gamma^2(c^2 - v^2) = c^2`,
      highlight: 'Always equals c² = 1 in natural units',
      values: [
        { name: '|u|', value: '1.000 (always!)' }
      ]
    },
    {
      label: 'Proper Time Rate',
      formula: String.raw`\frac{d\tau}{dt} = \frac{1}{\gamma} = \sqrt{1 - v^2/c^2}`,
      values: [
        { name: 'dτ/dt', value: properTimeRate.toFixed(4) }
      ],
      description: `Your clock runs at ${(properTimeRate * 100).toFixed(1)}% the rate of a stationary clock`
    },
    {
      label: 'Intuitive Interpretation',
      highlight: getIntuitiveStatement()
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      {/* Main Visualization */}
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Four-Velocity & The Constant Speed Through Spacetime
          </h2>
          <p className="text-gray-400 text-sm">
            Everything moves through spacetime at speed c. When you move faster through space,
            you move slower through time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
          {/* Velocity Circle */}
          <div className="bg-gray-900 rounded-lg p-4 flex flex-col">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
              Velocity Circle Diagram
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Four-velocity vector always has magnitude c (touches the circle)
            </p>
            <div className="flex-grow flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={400}
                height={400}
                className="border border-gray-700 rounded"
              />
            </div>
          </div>

          {/* Bar Chart */}
          <div className="bg-gray-900 rounded-lg p-4 flex flex-col">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
              Component Breakdown
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              How your motion is distributed between time and space
            </p>
            <div className="flex-grow flex items-center justify-center">
              <canvas
                ref={barChartRef}
                width={300}
                height={400}
                className="border border-gray-700 rounded"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="lg:w-96 space-y-4">
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>

          <ControlSlider
            label="Spatial Velocity (v/c)"
            value={currentBeta}
            onChange={setBeta}
            min={0}
            max={0.99}
            step={0.01}
            unit="c"
            precision={3}
            description="Your velocity through space"
            disabled={isRunning}
          />

          <div className="mb-4">
            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={showComponents}
                onChange={(e) => setShowComponents(e.target.checked)}
                className="mr-2"
              />
              Show Vector Components
            </label>
          </div>

          <button
            onClick={() => isRunning ? stopAnimation() : startAnimation()}
            className="w-full px-4 py-2 bg-spacetime-blue hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            {isRunning ? 'Stop Animation' : 'Animate: Accelerate'}
          </button>
        </div>

        {/* Equations Panel */}
        <EquationPanel
          title="Mathematical Relations"
          equations={equations}
        />

        {/* Info Panel */}
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            Deep Insight
          </h3>
          <div className="text-sm text-gray-300 space-y-3">
            <p>
              <strong>You're always moving through spacetime at speed c.</strong>
            </p>
            <p>
              When stationary in space, you move through time at maximum rate.
              As you accelerate through space, time slows down for you.
            </p>
            <p>
              At v = 0.866c, you move equally through space and time (~50% each).
            </p>
            <p>
              At v → c, you move almost entirely through space, and time nearly stops.
            </p>
            <p className="text-spacetime-gold font-medium">
              This is why nothing with mass can reach light speed: it would require
              100% motion through space, leaving 0% for time!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
