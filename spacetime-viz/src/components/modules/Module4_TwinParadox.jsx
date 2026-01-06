import { useState, useMemo } from 'react';
import MinkowskiCanvas from '../shared/MinkowskiCanvas';
import ControlSlider from '../shared/ControlSlider';
import EquationPanel from '../shared/EquationPanel';
import { lorentzFactor } from '../../utils/relativity';

export default function Module4_TwinParadox() {
  const [endTime, setEndTime] = useState(10);
  const [turnPoint, setTurnPoint] = useState(5);
  const [twinSpeed, setTwinSpeed] = useState(0.6);

  const gamma = lorentzFactor(twinSpeed);

  // Calculate paths
  const paths = useMemo(() => {
    // Home twin: straight worldline
    const homePath = {
      points: [
        { x: 0, ct: 0 },
        { x: 0, ct: endTime }
      ],
      color: '#51cf66',
      label: 'Home Twin',
      width: 3
    };

    // Traveling twin: out and back
    const outDistance = twinSpeed * turnPoint;
    const travelPath = {
      points: [
        { x: 0, ct: 0 },
        { x: outDistance, ct: turnPoint },
        { x: 0, ct: endTime }
      ],
      color: '#ff6b6b',
      label: 'Traveling Twin',
      width: 3
    };

    return { homePath, travelPath };
  }, [endTime, turnPoint, twinSpeed]);

  // Calculate proper times
  const homeProperTime = endTime; // Inertial, so Δτ = Δt
  const travelProperTime = (endTime / gamma); // Simplified for symmetric journey
  const ageDifference = homeProperTime - travelProperTime;

  const equations = [
    {
      label: 'Proper Time Formula',
      formula: String.raw`\tau = \int \sqrt{1 - \frac{v^2}{c^2}} \, dt = \int \frac{dt}{\gamma}`,
      description: 'Proper time depends on the path through spacetime'
    },
    {
      label: 'Home Twin (Inertial Path)',
      formula: String.raw`\tau_{\text{home}} = \Delta t`,
      values: [
        { name: 'Proper time', value: homeProperTime.toFixed(2) + ' years' }
      ]
    },
    {
      label: 'Traveling Twin',
      formula: String.raw`\tau_{\text{travel}} = \frac{\Delta t}{\gamma}`,
      values: [
        { name: 'γ', value: gamma.toFixed(3) },
        { name: 'Proper time', value: travelProperTime.toFixed(2) + ' years' }
      ]
    },
    {
      label: 'Age Difference',
      highlight: `Home twin is ${ageDifference.toFixed(2)} years older!`,
      values: [
        { name: 'Δτ', value: ageDifference.toFixed(2) + ' years' },
        { name: 'Percentage', value: ((ageDifference / homeProperTime) * 100).toFixed(1) + '%' }
      ]
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Worldlines & Proper Time (Twin Paradox)
          </h2>
          <p className="text-gray-400 text-sm">
            Proper time depends on the path taken through spacetime. Inertial paths maximize proper time.
          </p>
        </div>

        <div className="flex-grow bg-gray-900 rounded-lg p-4 flex flex-col items-center justify-center">
          <MinkowskiCanvas
            width={600}
            height={600}
            scale={40}
            beta={0}
            showRestGrid={true}
            showMovingGrid={false}
            showLightCone={true}
            showHyperbolas={false}
            events={[
              { x: 0, ct: 0, label: 'Start', color: '#ffd700' },
              { x: 0, ct: endTime, label: 'Reunion', color: '#ffd700' },
              { x: twinSpeed * turnPoint, ct: turnPoint, label: 'Turn', color: '#ff6b6b' }
            ]}
            worldlines={[paths.homePath, paths.travelPath]}
            gridSpacing={1}
          />
        </div>

        <div className="mt-4 bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-3">Proper Time Comparison</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">
                {homeProperTime.toFixed(2)}
              </div>
              <div className="text-sm text-gray-300">Home Twin's Age (years)</div>
              <div className="text-xs text-gray-500 mt-1">Straight worldline</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-400 mb-2">
                {travelProperTime.toFixed(2)}
              </div>
              <div className="text-sm text-gray-300">Traveling Twin's Age (years)</div>
              <div className="text-xs text-gray-500 mt-1">Bent worldline</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-700 text-center">
            <p className="text-spacetime-gold font-semibold">
              Age Difference: {ageDifference.toFixed(2)} years
            </p>
            <p className="text-xs text-gray-400 mt-1">
              The traveling twin is younger!
            </p>
          </div>
        </div>
      </div>

      <div className="lg:w-96 space-y-4">
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>

          <ControlSlider
            label="End Event Time (ct)"
            value={endTime}
            onChange={setEndTime}
            min={5}
            max={20}
            step={0.5}
            precision={1}
          />

          <ControlSlider
            label="Turnaround Point"
            value={turnPoint}
            onChange={setTurnPoint}
            min={1}
            max={endTime - 1}
            step={0.5}
            precision={1}
          />

          <ControlSlider
            label="Twin's Speed (outbound)"
            value={twinSpeed}
            onChange={setTwinSpeed}
            min={0.1}
            max={0.95}
            step={0.05}
            unit="c"
            precision={2}
          />
        </div>

        <EquationPanel title="Mathematical Relations" equations={equations} />

        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            Resolving the "Paradox"
          </h3>
          <div className="text-sm text-gray-300 space-y-2">
            <p>
              <strong>Not actually paradoxical:</strong> The twins' experiences are fundamentally different.
            </p>
            <p>
              • The home twin stays in a single inertial frame (straight worldline)
            </p>
            <p>
              • The traveling twin accelerates at the turnaround (bent worldline)
            </p>
            <p>
              • Proper time is path-dependent in spacetime, just like distance is path-dependent in space
            </p>
            <p className="text-spacetime-blue font-medium mt-3">
              The straight worldline through spacetime accumulates <em>maximum</em> proper time!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
