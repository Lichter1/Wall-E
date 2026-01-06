import { useState } from 'react';
import ControlSlider from '../shared/ControlSlider';
import EquationPanel from '../shared/EquationPanel';
import Clock from '../shared/Clock';
import { gravitationalTimeDilation, schwarzschildRadius } from '../../utils/relativity';
import { useTimeAnimation } from '../../hooks/useAnimation';

export default function Module6_GravitationalTime() {
  const [mass, setMass] = useState(1);  // In Earth masses for this example
  const [height1, setHeight1] = useState(6371); // Earth surface (km)
  const [height2, setHeight2] = useState(20200 + 6371); // GPS orbit
  const [duration, setDuration] = useState(1); // days

  const { time, isRunning, start, stop, reset } = useTimeAnimation(1);

  // Earth parameters (in geometric units, scaled)
  const earthMass = mass * 0.0000044;  // Earth mass in geometric units
  const rs = schwarzschildRadius(earthMass);

  const r1 = height1;
  const r2 = height2;

  const dilation1 = gravitationalTimeDilation(r1, earthMass);
  const dilation2 = gravitationalTimeDilation(r2, earthMass);

  const time1 = time * dilation1;
  const time2 = time * dilation2;
  const timeDiff = time2 - time1;

  // GPS calculation (microseconds per day)
  const srEffect = -7.2; // SR time dilation (satellite moving)
  const grEffect = 45.9; // GR time dilation (satellite higher)
  const netEffect = srEffect + grEffect;

  const equations = [
    {
      label: 'Gravitational Time Dilation',
      formula: String.raw`\frac{d\tau}{dt} = \sqrt{1 - \frac{r_s}{r}} = \sqrt{1 - \frac{2GM}{rc^2}}`,
      description: 'Clocks run slower deeper in gravitational well'
    },
    {
      label: 'Time Ratio Between Two Heights',
      formula: String.raw`\frac{\tau_2}{\tau_1} = \sqrt{\frac{1 - r_s/r_2}{1 - r_s/r_1}}`,
      values: [
        { name: 'At r₁', value: height1.toFixed(0) + ' km' },
        { name: 'At r₂', value: height2.toFixed(0) + ' km' },
        { name: 'τ₂/τ₁', value: (dilation2 / dilation1).toFixed(9) }
      ]
    },
    {
      label: 'Weak Field Approximation',
      formula: String.raw`\frac{\Delta \tau}{\tau} \approx \frac{g \Delta h}{c^2}`,
      description: 'Valid for Earth and similar weak fields'
    },
    {
      label: 'GPS Satellite Correction',
      highlight: 'Daily time drift if uncorrected:',
      values: [
        { name: 'SR effect (velocity)', value: srEffect.toFixed(1) + ' μs/day' },
        { name: 'GR effect (altitude)', value: '+' + grEffect.toFixed(1) + ' μs/day' },
        { name: 'Net effect', value: '+' + netEffect.toFixed(1) + ' μs/day' }
      ],
      description: 'GR effect dominates - satellite clocks run faster!'
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Gravitational Time Dilation
          </h2>
          <p className="text-gray-400 text-sm">
            Clocks run at different rates at different gravitational potentials
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Clock Tower */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
              Clock Comparison
            </h3>

            <div className="relative h-96 bg-gradient-to-t from-purple-900 to-blue-900 rounded-lg p-4 flex flex-col justify-between">
              {/* Upper clock */}
              <div className="flex flex-col items-center bg-gray-900 bg-opacity-70 rounded-lg p-4">
                <Clock
                  label={`Higher Altitude (${height2.toFixed(0)} km)`}
                  time={time2}
                  rate={dilation2}
                  color="#51cf66"
                  size={80}
                />
                <div className="text-xs text-gray-300 mt-2">
                  Runs faster (weaker gravity)
                </div>
              </div>

              {/* Gradient shows gravity well */}
              <div className="flex-grow flex items-center justify-center">
                <div className="text-sm text-white text-center">
                  <div>⬇</div>
                  <div>Gravitational Field</div>
                  <div>⬇</div>
                </div>
              </div>

              {/* Lower clock */}
              <div className="flex flex-col items-center bg-gray-900 bg-opacity-70 rounded-lg p-4">
                <Clock
                  label={`Lower Altitude (${height1.toFixed(0)} km)`}
                  time={time1}
                  rate={dilation1}
                  color="#ff6b6b"
                  size={80}
                />
                <div className="text-xs text-gray-300 mt-2">
                  Runs slower (stronger gravity)
                </div>
              </div>
            </div>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-300">
                Time difference: <span className="text-spacetime-blue font-mono">
                  {(timeDiff * 1e9).toFixed(2)} nanoseconds
                </span>
              </p>
            </div>

            <div className="flex gap-2 mt-4">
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

          {/* GPS Example */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
              GPS Satellite Example
            </h3>

            <div className="space-y-4">
              <div className="bg-gray-800 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Special Relativity Effect</h4>
                <p className="text-sm text-gray-300 mb-2">
                  Satellite is moving at ~3.9 km/s relative to Earth's surface
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Time dilation:</span>
                  <span className="text-red-400 font-mono">{srEffect} μs/day</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Clock runs slower</p>
              </div>

              <div className="text-2xl text-center text-white">+</div>

              <div className="bg-gray-800 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">General Relativity Effect</h4>
                <p className="text-sm text-gray-300 mb-2">
                  Satellite is ~20,200 km above Earth's surface
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Gravitational dilation:</span>
                  <span className="text-green-400 font-mono">+{grEffect} μs/day</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Clock runs faster</p>
              </div>

              <div className="text-2xl text-center text-white">=</div>

              <div className="bg-purple-900 bg-opacity-50 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Net Effect</h4>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total drift per day:</span>
                  <span className="text-spacetime-gold font-mono text-xl">
                    +{netEffect} μs/day
                  </span>
                </div>
                <p className="text-xs text-gray-300 mt-2">
                  Without correction, GPS would accumulate ~10 km error per day!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:w-96 space-y-4">
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>

          <ControlSlider
            label="Central Mass"
            value={mass}
            onChange={setMass}
            min={0.1}
            max={10}
            step={0.1}
            unit="M⊕"
            precision={1}
            description="In Earth masses"
          />

          <ControlSlider
            label="Observer 1 Height"
            value={height1}
            onChange={setHeight1}
            min={6371}
            max={50000}
            step={100}
            unit="km"
            precision={0}
          />

          <ControlSlider
            label="Observer 2 Height"
            value={height2}
            onChange={setHeight2}
            min={6371}
            max={50000}
            step={100}
            unit="km"
            precision={0}
          />
        </div>

        <EquationPanel title="Mathematical Relations" equations={equations} />

        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            Real-World Applications
          </h3>
          <ul className="text-sm text-gray-300 space-y-2">
            <li>• <strong>GPS</strong>: Must account for both SR and GR effects</li>
            <li>• <strong>Atomic clocks</strong>: Can measure cm-scale height differences</li>
            <li>• <strong>Gravitational redshift</strong>: Light climbing out of gravity well loses energy</li>
            <li>• Confirmed by Pound-Rebka experiment (1959)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
