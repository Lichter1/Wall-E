import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import ControlSlider from '../shared/ControlSlider';
import EquationPanel from '../shared/EquationPanel';
import { schwarzschildRadius, flammParaboloid } from '../../utils/relativity';
import { embeddingMesh, iscoRadius } from '../../utils/geodesics';
import * as THREE from 'three';

function EmbeddingSurface({ mass, rMin, rMax }) {
  const meshRef = useRef();
  const rs = schwarzschildRadius(mass);

  useEffect(() => {
    if (!meshRef.current) return;

    const { vertices, indices } = embeddingMesh(mass, rMin, rMax, 50, 64);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.computeVertexNormals();

    meshRef.current.geometry.dispose();
    meshRef.current.geometry = geometry;
  }, [mass, rMin, rMax, rs]);

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
      <bufferGeometry />
      <meshStandardMaterial
        color="#9d4edd"
        wireframe={false}
        side={THREE.DoubleSide}
        metalness={0.3}
        roughness={0.7}
      />
    </mesh>
  );
}

function GridHelper() {
  return (
    <>
      <gridHelper args={[20, 20, '#444444', '#222222']} />
      <axesHelper args={[10]} />
    </>
  );
}

export default function Module5_Curvature() {
  const [mass, setMass] = useState(1);
  const [showGrid, setShowGrid] = useState(true);

  const rs = schwarzschildRadius(mass);
  const rMin = rs * 1.1;
  const rMax = rs * 10;
  const isco = iscoRadius(mass);

  const equations = [
    {
      label: 'Schwarzschild Metric',
      formula: String.raw`ds^2 = -\left(1 - \frac{r_s}{r}\right)c^2 dt^2 + \left(1 - \frac{r_s}{r}\right)^{-1} dr^2 + r^2 d\Omega^2`,
      description: 'The "shape" of spacetime around a spherical mass'
    },
    {
      label: 'Schwarzschild Radius',
      formula: String.raw`r_s = \frac{2GM}{c^2}`,
      values: [
        { name: 'Mass M', value: mass.toFixed(2) },
        { name: 'rₛ', value: rs.toFixed(3) }
      ],
      description: 'Event horizon radius'
    },
    {
      label: 'Flamm\'s Paraboloid (Embedding)',
      formula: String.raw`z(r) = 2\sqrt{r_s(r - r_s)}`,
      description: 'Embedding function for visualization (not physical!)'
    },
    {
      label: 'ISCO (Innermost Stable Circular Orbit)',
      values: [
        { name: 'r_ISCO', value: isco.toFixed(3) },
        { name: 'In units of rₛ', value: (isco / rs).toFixed(1) + ' rₛ' }
      ],
      description: 'Closest stable orbit around a black hole'
    }
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      <div className="flex-grow flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-2">
            Spacetime Curvature (General Relativity)
          </h2>
          <p className="text-gray-400 text-sm">
            Mass curves the geometry of spacetime. Objects follow geodesics (straightest paths) in this curved geometry.
          </p>
        </div>

        <div className="flex-grow bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            Flamm's Paraboloid Embedding
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            3D visualization of curved spacetime geometry (rotate with mouse)
          </p>

          <div className="h-[500px] border border-gray-700 rounded">
            <Canvas camera={{ position: [10, 10, 10], fov: 50 }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <pointLight position={[-10, -10, -10]} intensity={0.5} />

              <EmbeddingSurface mass={mass} rMin={rMin} rMax={rMax} />

              {/* Central mass indicator */}
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[rs * 0.5, 32, 32]} />
                <meshStandardMaterial color="#000000" />
              </mesh>

              {showGrid && <GridHelper />}

              <OrbitControls
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
              />
            </Canvas>
          </div>

          <div className="mt-4 text-sm text-gray-400">
            <p>
              <strong>Note:</strong> This is an embedding diagram - a way to visualize 2D curved space
              in 3D. The actual curvature is in 4D spacetime!
            </p>
          </div>
        </div>
      </div>

      <div className="lg:w-96 space-y-4">
        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Controls</h3>

          <ControlSlider
            label="Central Mass (M)"
            value={mass}
            onChange={setMass}
            min={0.1}
            max={5}
            step={0.1}
            precision={1}
            description="Mass in geometric units"
          />

          <div className="mt-4">
            <label className="flex items-center text-sm text-gray-300">
              <input
                type="checkbox"
                checked={showGrid}
                onChange={(e) => setShowGrid(e.target.checked)}
                className="mr-2"
              />
              Show Grid
            </label>
          </div>
        </div>

        <EquationPanel title="Mathematical Relations" equations={equations} />

        <div className="bg-gray-900 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-spacetime-gold mb-2">
            Key Insights
          </h3>
          <ul className="text-sm text-gray-300 space-y-2">
            <li>• Mass curves spacetime geometry</li>
            <li>• Gravity is not a force - it's curved geometry</li>
            <li>• Objects follow geodesics (straightest paths)</li>
            <li>• Inside rₛ (event horizon), even light can't escape</li>
            <li>• The funnel gets steeper as mass increases</li>
            <li>• ISCO at 3rₛ - closer orbits are unstable</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
