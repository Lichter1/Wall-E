import { useState } from 'react';
import ControlSlider from '../shared/ControlSlider';
import EquationPanel from '../shared/EquationPanel';
import Clock, { LightClock } from '../shared/Clock';
import { lorentzFactor, timeDilation, lengthContraction, spacetimeInterval } from '../../utils/relativity';
import { useTimeAnimation } from '../../hooks/useAnimation';

export default function Module3_TimeDilation() {
  const [beta, setBeta] = useState(0.6);
  const [properLength, setProperLength] = useState(5);
  const [clockSpeed, setClockSpeed] = useState(1);
  const [showLightClock, setShowLightClock] = useState(true);

  const { time, isRunning, start, stop, reset } = useTimeAnimation(clockSpeed);

  const gamma = lorentzFactor(beta);
  const dilationFactor = timeDilation(beta);
  const contractionFactor = lengthContraction(beta);
  const contractedLength = properLength * contractionFactor;

  // Time for each clock
  const restTime = time;
  const movingTime = time * dilationFactor;

  const equations = [
    {
      label: 'Time Dilation',
      formula: String.raw`\Delta t = \gamma \Delta \tau`,
      values: [
        { name: 'γ', value: gamma.toFixed(3) },
        { name: 'Proper time Δτ', value: movingTime.toFixed(2) + 's' },
        { name: 'Coordinate time Δt', value: restTime.toFixed(2) + 's' }
      ],
      description: 'Moving clocks run slower by factor γ'
    },
    {
      label: 'Length Contraction',
      formula: String.raw`L = \frac{L_0}{\gamma} = L_0\sqrt{1-\beta^2}`,
      values: [
        { name: 'Proper length L₀', value: properLength.toFixed(2) },
        { name: 'Contracted length L', value: contractedLength.toFixed(2) },
        { name: 'Contraction factor', value: contractionFactor.toFixed(3) }
      ],
      description: 'Moving objects contract along direction of motion'
    },
    {
      label: 'Spacetime Interval (Invariant)',
      formula: String.raw`\Delta s^2 = c^2\Delta t^2 - \Delta x^2`,
      highlight: 'Same in all frames!'
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Time Dilation & Length Contraction
          </h2>
          <p className="text-gray-400 text-sm">
            Direct visualization of relativistic effects on time and space
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Time Dilation Panel */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
              Time Dilation
            </h3>

            <div className="flex justify-around items-center mb-6">
              <Clock
                label="Rest Frame Clock"
                time={restTime}
                rate={1}
                color="#51cf66"
                size={100}
              />

              <Clock
                label="Moving Frame Clock"
                time={movingTime}
                rate={dilationFactor}
                color="#ff6b6b"
                size={100}
              />
            </div>

            <div className="text-center text-sm text-gray-300 mb-4">
              <p>Age difference: <span className="text-spacetime-blue font-mono">
                {(restTime - movingTime).toFixed(2)}s
              </span></p>
              <p className="text-xs text-gray-500 mt-1">
                Moving clock runs at {(dilationFactor * 100).toFixed(1)}% speed
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={isRunning ? stop : start}
                className="flex-1 px-4 py-2 bg-spacetime-blue hover:bg-blue-600 text-white rounded font-medium transition-colors"
              >
                {isRunning ? 'Pause' : 'Start'}
              </button>
              <button
                onClick={reset}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Length Contraction Panel */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
              Length Contraction
            </h3>

            <div className="space-y-6">
              {/* Rest frame rod */}
              <div>
                <p className="text-sm text-gray-300 mb-2">Proper Length (Rest Frame)</p>
                <div className="relative h-12 bg-gray-800 rounded flex items-center justify-center">
                  <div
                    className="h-8 bg-green-500 rounded flex items-center justify-center text-white text-xs font-mono"
                    style={{ width: `${properLength * 40}px` }}
                  >
                    L₀ = {properLength.toFixed(1)}
                  </div>
                </div>
              </div>

              {/* Moving frame rod */}
              <div>
                <p className="text-sm text-gray-300 mb-2">Measured Length (Moving Frame)</p>
                <div className="relative h-12 bg-gray-800 rounded flex items-center justify-center">
                  <div
                    className="h-8 bg-red-500 rounded flex items-center justify-center text-white text-xs font-mono"
                    style={{ width: `${contractedLength * 40}px` }}
                  >
                    L = {contractedLength.toFixed(1)}
                  </div>
                </div>
              </div>

              <div className="text-center text-sm text-gray-300">
                <p>Contraction: <span className="text-spacetime-blue font-mono">
                  {((1 - contractionFactor) * 100).toFixed(1)}%
                </span></p>
              </div>
            </div>
          </div>

          {/* Light Clock */}
          {showLightClock && (
            <>
              <div className="bg-gray-900 rounded-lg p-6 flex flex-col items-center">
                <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
                  Light Clock (Rest Frame)
                </h3>
                <LightClock beta={0} size={120} isAnimating={isRunning} />
                <p className="text-xs text-gray-400 mt-4 text-center">
                  Photon travels straight up and down
                </p>
              </div>

              <div className="bg-gray-900 rounded-lg p-6 flex flex-col items-center">
                <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
                  Light Clock (Moving Frame)
                </h3>
                <LightClock beta={beta} size={120} isAnimating={isRunning} />
                <p className="text-xs text-gray-400 mt-4 text-center">
                  Photon travels diagonal path → takes longer!
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Control Panel */}
      <div className="lg:w-96 space-y-4">
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>

          <ControlSlider
            label="Relative Velocity (β)"
            value={beta}
            onChange={setBeta}
            min={0}
            max={0.95}
            step={0.01}
            unit="c"
            precision={2}
          />

          <ControlSlider
            label="Proper Length (L₀)"
            value={properLength}
            onChange={setProperLength}
            min={1}
            max={10}
            step={0.1}
            precision={1}
          />

          <ControlSlider
            label="Animation Speed"
            value={clockSpeed}
            onChange={setClockSpeed}
            min={0.5}
            max={2}
            step={0.1}
            unit="×"
            precision={1}
          />

          <div className="mt-4">
            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={showLightClock}
                onChange={(e) => setShowLightClock(e.target.checked)}
                className="mr-2"
              />
              Show Light Clock
            </label>
          </div>
        </div>

        <EquationPanel title="Mathematical Relations" equations={equations} />

        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            Key Insights
          </h3>
          <ul className="text-sm text-gray-300 space-y-2">
            <li>• Moving clocks run slower (time dilation)</li>
            <li>• Moving objects contract along motion direction</li>
            <li>• Both effects increase dramatically near c</li>
            <li>• Light clock shows <em>why</em> time dilates</li>
            <li>• These aren't illusions - they're real geometric effects!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
