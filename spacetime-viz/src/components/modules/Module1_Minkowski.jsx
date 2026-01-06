import { useState } from 'react';
import MinkowskiCanvas from '../shared/MinkowskiCanvas';
import ControlSlider from '../shared/ControlSlider';
import EquationPanel from '../shared/EquationPanel';
import { lorentzTransform, lorentzFactor, spacetimeInterval, axisTiltAngle } from '../../utils/relativity';
import { useOscillator } from '../../hooks/useAnimation';

export default function Module1_Minkowski() {
  const [beta, setBeta] = useState(0);
  const [showRestGrid, setShowRestGrid] = useState(true);
  const [showMovingGrid, setShowMovingGrid] = useState(true);
  const [showLightCone, setShowLightCone] = useState(true);
  const [showHyperbolas, setShowHyperbolas] = useState(false);
  const [events, setEvents] = useState([
    { x: 2, ct: 3, label: 'A', color: '#ff6b6b' },
    { x: -1, ct: 2, label: 'B', color: '#51cf66' }
  ]);

  const { value: animatedBeta, isRunning, start: startAnimation, stop: stopAnimation } = useOscillator(-0.9, 0.9, 5000);

  const handleCanvasClick = (x, ct) => {
    const newEvent = {
      x,
      ct,
      label: String.fromCharCode(65 + events.length),
      color: ['#ff6b6b', '#51cf66', '#4a9eff', '#ffd700', '#9d4edd'][events.length % 5]
    };
    setEvents([...events, newEvent]);
  };

  const handleEventDrag = (index, x, ct) => {
    const newEvents = [...events];
    newEvents[index] = { ...newEvents[index], x, ct };
    setEvents(newEvents);
  };

  const clearEvents = () => {
    setEvents([]);
  };

  const handleAnimationToggle = () => {
    if (isRunning) {
      stopAnimation();
    } else {
      startAnimation();
    }
  };

  // Use animated beta if animation is running
  const currentBeta = isRunning ? animatedBeta : beta;

  // Calculate derived quantities
  const gamma = lorentzFactor(currentBeta);
  const tiltAngle = axisTiltAngle(currentBeta);

  // Prepare equations with live values
  const equations = [
    {
      label: 'Lorentz Factor',
      formula: String.raw`\gamma = \frac{1}{\sqrt{1 - \beta^2}}`,
      values: [
        { name: 'β (v/c)', value: currentBeta.toFixed(3) },
        { name: 'γ', value: gamma.toFixed(3) }
      ],
      description: 'Time dilation and length contraction factor'
    },
    {
      label: 'Lorentz Transformation (S → S\')',
      formula: String.raw`\begin{aligned}
x' &= \gamma(x - \beta \cdot ct) \\
ct' &= \gamma(ct - \beta \cdot x)
\end{aligned}`,
      description: 'Transform coordinates from rest frame S to moving frame S\''
    },
    {
      label: 'Inverse Transformation (S\' → S)',
      formula: String.raw`\begin{aligned}
x &= \gamma(x' + \beta \cdot ct') \\
ct &= \gamma(ct' + \beta \cdot x')
\end{aligned}`,
      description: 'Transform coordinates from moving frame S\' to rest frame S'
    },
    {
      label: 'Axis Tilt Angle',
      formula: String.raw`\theta = \arctan(\beta)`,
      values: [
        { name: 'θ (radians)', value: tiltAngle.toFixed(3) },
        { name: 'θ (degrees)', value: (tiltAngle * 180 / Math.PI).toFixed(1) + '°' }
      ],
      description: 'Angle by which S\' axes tilt toward light cone'
    }
  ];

  // Add event-specific equations
  events.forEach(event => {
    const { xPrime, ctPrime } = lorentzTransform(event.x, event.ct, currentBeta);
    const interval = spacetimeInterval(event.ct, event.x);
    const intervalType = interval > 0 ? 'Timelike' : (interval < 0 ? 'Spacelike' : 'Lightlike');

    equations.push({
      label: `Event ${event.label}`,
      values: [
        { name: 'S frame (x, ct)', value: `(${event.x.toFixed(2)}, ${event.ct.toFixed(2)})` },
        { name: 'S\' frame (x\', ct\')', value: `(${xPrime.toFixed(2)}, ${ctPrime.toFixed(2)})` },
        { name: 'Interval s²', value: interval.toFixed(3) },
        { name: 'Type', value: intervalType }
      ],
      highlight: Math.abs(interval) > 0.01 ? `Invariant: s² = ${interval.toFixed(3)}` : undefined
    });
  });

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      {/* Main Canvas */}
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Minkowski Diagram & Lorentz Transformations
          </h2>
          <p className="text-gray-400 text-sm">
            Visualize how spacetime coordinates transform between inertial reference frames.
            Click to add events, drag to move them.
          </p>
        </div>

        <div className="flex-grow flex items-center justify-center bg-gray-900 rounded-lg p-4">
          <MinkowskiCanvas
            width={700}
            height={700}
            scale={60}
            beta={currentBeta}
            showRestGrid={showRestGrid}
            showMovingGrid={showMovingGrid}
            showLightCone={showLightCone}
            showHyperbolas={showHyperbolas}
            events={events}
            worldlines={[
              {
                points: [
                  { x: 0, ct: -10 },
                  { x: 0, ct: 10 }
                ],
                color: '#888888',
                width: 2,
                label: 'Rest in S',
                dashed: false
              },
              ...(Math.abs(currentBeta) > 0.01 ? [{
                points: [
                  { x: currentBeta * -10, ct: -10 },
                  { x: currentBeta * 10, ct: 10 }
                ],
                color: '#4a9eff',
                width: 2,
                label: 'Rest in S\'',
                dashed: true
              }] : [])
            ]}
            onCanvasClick={handleCanvasClick}
            onEventDrag={handleEventDrag}
            gridSpacing={1}
          />
        </div>

        <div className="mt-4 flex gap-2">
          <div className="text-sm text-gray-400">
            <span className="inline-block w-3 h-3 bg-gray-500 mr-1"></span> Rest Frame (S)
          </div>
          <div className="text-sm text-gray-400">
            <span className="inline-block w-3 h-3 bg-spacetime-blue mr-1"></span> Moving Frame (S')
          </div>
          <div className="text-sm text-gray-400">
            <span className="inline-block w-3 h-3 bg-spacetime-gold mr-1"></span> Light Cone
          </div>
          {showHyperbolas && (
            <div className="text-sm text-gray-400">
              <span className="inline-block w-3 h-3 bg-spacetime-purple mr-1"></span> Invariant Hyperbolas
            </div>
          )}
        </div>
      </div>

      {/* Control Panel */}
      <div className="lg:w-96 space-y-4">
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>

          <ControlSlider
            label="Relative Velocity (β = v/c)"
            value={currentBeta}
            onChange={setBeta}
            min={-0.95}
            max={0.95}
            step={0.01}
            unit="c"
            precision={2}
            description="Velocity of S' frame relative to S frame"
            disabled={isRunning}
          />

          <div className="space-y-2 mb-4">
            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={showRestGrid}
                onChange={(e) => setShowRestGrid(e.target.checked)}
                className="mr-2"
              />
              Show Rest Frame Grid (S)
            </label>

            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={showMovingGrid}
                onChange={(e) => setShowMovingGrid(e.target.checked)}
                className="mr-2"
              />
              Show Moving Frame Grid (S')
            </label>

            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={showLightCone}
                onChange={(e) => setShowLightCone(e.target.checked)}
                className="mr-2"
              />
              Show Light Cone
            </label>

            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={showHyperbolas}
                onChange={(e) => setShowHyperbolas(e.target.checked)}
                className="mr-2"
              />
              Show Calibration Hyperbolas
            </label>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleAnimationToggle}
              className="w-full px-4 py-2 bg-spacetime-blue hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              {isRunning ? 'Stop Animation' : 'Animate β'}
            </button>

            <button
              onClick={clearEvents}
              className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
            >
              Clear Events
            </button>
          </div>
        </div>

        {/* Equations Panel */}
        <EquationPanel
          title="Mathematical Relations"
          equations={equations}
        />

        {/* Info Panel */}
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            Key Concepts
          </h3>
          <ul className="text-sm text-gray-300 space-y-2">
            <li>• The light cone is <strong>invariant</strong> - always at 45°</li>
            <li>• S' axes tilt toward the light cone as β → 1</li>
            <li>• Spacetime interval s² is the <strong>same in all frames</strong></li>
            <li>• Timelike: s² &gt; 0 (causally connected)</li>
            <li>• Spacelike: s² &lt; 0 (causally disconnected)</li>
            <li>• At β = 0, both frames are identical</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
