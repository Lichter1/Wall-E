import { useState } from 'react';
import Navigation from './components/Navigation';
import Module1_Minkowski from './components/modules/Module1_Minkowski';
import Module2_FourVelocity from './components/modules/Module2_FourVelocity';
import Module3_TimeDilation from './components/modules/Module3_TimeDilation';
import Module4_TwinParadox from './components/modules/Module4_TwinParadox';
import Module5_Curvature from './components/modules/Module5_Curvature';
import Module6_GravitationalTime from './components/modules/Module6_GravitationalTime';
import Module7_Combined from './components/modules/Module7_Combined';

const modules = [
  Module1_Minkowski,
  Module2_FourVelocity,
  Module3_TimeDilation,
  Module4_TwinParadox,
  Module5_Curvature,
  Module6_GravitationalTime,
  Module7_Combined
];

function App() {
  const [currentModule, setCurrentModule] = useState(0);

  const CurrentModuleComponent = modules[currentModule];

  return (
    <div className="flex h-screen bg-spacetime-dark overflow-hidden">
      <Navigation
        currentModule={currentModule}
        onModuleChange={setCurrentModule}
      />

      <main className="flex-grow overflow-auto p-6">
        <CurrentModuleComponent />
      </main>
    </div>
  );
}

export default App;
