import { useState } from 'react';
import ControlSlider from '../shared/ControlSlider';
import EquationPanel from '../shared/EquationPanel';
import Clock from '../shared/Clock';
import {
  schwarzschildRadius,
  combinedTimeDilation,
  orbitalVelocity,
  gravitationalTimeDilation,
  timeDilation as srTimeDilation
} from '../../utils/relativity';
import { useTimeAnimation } from '../../hooks/useAnimation';

export default function Module7_Combined() {
  const [mass, setMass] = useState(2);
  const [orbitalRadius, setOrbitalRadius] = useState(10);
  const [includeSR, setIncludeSR] = useState(true);
  const [includeGR, setIncludeGR] = useState(true);

  const { time, isRunning, start, stop, reset } = useTimeAnimation(1);

  const rs = schwarzschildRadius(mass);
  const minRadius = rs * 3; // ISCO

  const vOrbit = orbitalVelocity(orbitalRadius, mass);
  const beta = vOrbit;

  // Individual effects
  const grFactor = gravitationalTimeDilation(orbitalRadius, mass);
  const srFactor = srTimeDilation(beta);
  const combinedFactor = combinedTimeDilation(orbitalRadius, mass);

  // Calculate time for each scenario
  const distantTime = time;
  const grOnlyTime = includeGR && !includeSR ? time * grFactor : time;
  const srOnlyTime = !includeGR && includeSR ? time * srFactor : time;
  const combinedTime = includeGR && includeSR ? time * combinedFactor :
                       includeGR ? grOnlyTime :
                       includeSR ? srOnlyTime : time;

  const equations = [
    {
      label: 'Orbital Velocity (from GR)',
      formula: String.raw`v_{orbit} = \sqrt{\frac{GM}{r}} = \sqrt{\frac{r_s c^2}{2r}}`,
      values: [
        { name: 'v_orbit', value: vOrbit.toFixed(4) + 'c' },
        { name: 'β', value: beta.toFixed(4) }
      ],
      description: 'Velocity required for circular orbit at radius r'
    },
    {
      label: 'SR Time Dilation (Velocity Only)',
      formula: String.raw`\left(\frac{d\tau}{dt}\right)_{SR} = \sqrt{1 - \frac{v^2}{c^2}}`,
      values: [
        { name: 'SR factor', value: srFactor.toFixed(6) }
      ],
      description: 'Time dilation due to orbital motion'
    },
    {
      label: 'GR Time Dilation (Gravity Only)',
      formula: String.raw`\left(\frac{d\tau}{dt}\right)_{GR} = \sqrt{1 - \frac{r_s}{r}}`,
      values: [
        { name: 'GR factor', value: grFactor.toFixed(6) }
      ],
      description: 'Time dilation due to gravitational potential'
    },
    {
      label: 'Combined Time Dilation',
      formula: String.raw`\frac{d\tau}{dt} = \sqrt{1 - \frac{3r_s}{2r}}`,
      highlight: 'Combines both SR and GR effects!',
      values: [
        { name: 'Combined factor', value: combinedFactor.toFixed(6) },
        { name: 'Per day drift', value: ((1 - combinedFactor) * 86400).toFixed(3) + ' seconds' }
      ],
      description: 'For circular orbit: product of SR and GR factors simplifies beautifully'
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Combined Visualization - The Complete Picture
          </h2>
          <p className="text-gray-400 text-sm">
            See how SR and GR effects combine for a particle in orbit
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Orbital Scenario Diagram */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
              Orbital Scenario
            </h3>

            <div className="relative w-full aspect-square bg-gradient-radial from-purple-900 to-black rounded-lg flex items-center justify-center">
              {/* Central mass */}
              <div className="absolute w-16 h-16 bg-black rounded-full border-4 border-purple-500 flex items-center justify-center">
                <span className="text-white text-xs">M</span>
              </div>

              {/* Event horizon */}
              <div
                className="absolute rounded-full border-2 border-red-500 border-dashed"
                style={{
                  width: `${(rs / orbitalRadius) * 200}px`,
                  height: `${(rs / orbitalRadius) * 200}px`
                }}
              />

              {/* ISCO */}
              <div
                className="absolute rounded-full border-2 border-yellow-500 border-dotted"
                style={{
                  width: `${(minRadius / orbitalRadius) * 200}px`,
                  height: `${(minRadius / orbitalRadius) * 200}px`
                }}
              />

              {/* Orbit */}
              <div className="absolute w-64 h-64 rounded-full border-2 border-spacetime-blue">
                {/* Orbiting particle */}
                <div
                  className="absolute w-4 h-4 bg-spacetime-blue rounded-full"
                  style={{
                    top: '50%',
                    left: '100%',
                    transform: `translate(-50%, -50%) rotate(${time * 20}deg) translateX(128px) rotate(-${time * 20}deg)`
                  }}
                >
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-white whitespace-nowrap">
                    Orbiting
                  </div>
                </div>
              </div>

              {/* Labels */}
              <div className="absolute bottom-4 left-4 text-xs space-y-1">
                <div className="text-red-400">─── Event Horizon (rₛ)</div>
                <div className="text-yellow-400">─ ─ ISCO (3rₛ)</div>
                <div className="text-spacetime-blue">─── Orbital Path</div>
              </div>
            </div>

            <div className="mt-4 text-sm text-gray-300 space-y-2">
              <div className="flex justify-between">
                <span>Orbital radius:</span>
                <span className="font-mono">{orbitalRadius.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>In units of rₛ:</span>
                <span className="font-mono">{(orbitalRadius / rs).toFixed(2)} rₛ</span>
              </div>
              <div className="flex justify-between">
                <span>Orbital velocity:</span>
                <span className="font-mono">{(beta * 100).toFixed(2)}% c</span>
              </div>
            </div>
          </div>

          {/* Clock Comparison Dashboard */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-spacetime-gold mb-4">
              Time Dilation Comparison
            </h3>

            <div className="space-y-4">
              {/* Distant observer */}
              <div className="bg-gray-800 rounded-lg p-4">
                <Clock
                  label="Distant Observer (Stationary, far from mass)"
                  time={distantTime}
                  rate={1}
                  color="#ffffff"
                  size={70}
                />
              </div>

              {/* Orbiting observer */}
              <div className="bg-gradient-to-r from-purple-900 to-blue-900 rounded-lg p-4">
                <Clock
                  label="Orbiting Observer"
                  time={combinedTime}
                  rate={combinedFactor}
                  color="#4a9eff"
                  size={70}
                />
                <div className="mt-2 text-xs text-gray-300">
                  {includeGR && includeSR && 'SR + GR effects'}
                  {includeGR && !includeSR && 'GR effect only'}
                  {!includeGR && includeSR && 'SR effect only'}
                  {!includeGR && !includeSR && 'No relativistic effects'}
                </div>
              </div>

              {/* Time difference */}
              <div className="bg-spacetime-purple bg-opacity-30 rounded-lg p-4 border border-spacetime-purple">
                <div className="text-center">
                  <div className="text-sm text-gray-300 mb-1">Proper Time Difference</div>
                  <div className="text-2xl font-bold text-spacetime-gold">
                    {(distantTime - combinedTime).toFixed(3)}s
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Orbiting clock is slower
                  </div>
                </div>
              </div>

              {/* Effect breakdown */}
              <div className="text-xs space-y-1">
                <div className="flex justify-between text-gray-300">
                  <span>SR contribution:</span>
                  <span className="font-mono">{((1 - srFactor) * 100).toFixed(3)}%</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>GR contribution:</span>
                  <span className="font-mono">{((1 - grFactor) * 100).toFixed(3)}%</span>
                </div>
                <div className="flex justify-between text-spacetime-gold font-medium">
                  <span>Combined effect:</span>
                  <span className="font-mono">{((1 - combinedFactor) * 100).toFixed(3)}%</span>
                </div>
              </div>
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
        </div>
      </div>

      <div className="lg:w-96 space-y-4">
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>

          <ControlSlider
            label="Central Mass"
            value={mass}
            onChange={setMass}
            min={0.5}
            max={10}
            step={0.1}
            precision={1}
            description="Mass in geometric units"
          />

          <ControlSlider
            label="Orbital Radius"
            value={orbitalRadius}
            onChange={setOrbitalRadius}
            min={minRadius}
            max={50}
            step={0.5}
            precision={1}
            description={`Minimum: ${minRadius.toFixed(1)} (ISCO)`}
          />

          <div className="space-y-2 mt-4">
            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={includeSR}
                onChange={(e) => setIncludeSR(e.target.checked)}
                className="mr-2"
              />
              Include SR Effects (velocity)
            </label>

            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={includeGR}
                onChange={(e) => setIncludeGR(e.target.checked)}
                className="mr-2"
              />
              Include GR Effects (gravity)
            </label>
          </div>
        </div>

        <EquationPanel title="Mathematical Relations" equations={equations} />

        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            The Big Picture
          </h3>
          <div className="text-sm text-gray-300 space-y-2">
            <p>
              <strong>This module unifies everything:</strong>
            </p>
            <p>
              • SR tells us motion through spacetime dilates time
            </p>
            <p>
              • GR tells us gravity curves spacetime geometry
            </p>
            <p>
              • For an orbiting particle, both effects combine
            </p>
            <p className="text-spacetime-gold font-medium">
              The formula dτ/dt = √(1 - 3rₛ/2r) elegantly captures both physics!
            </p>
            <p>
              This is the foundation of GPS, black hole physics, and gravitational wave detection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
