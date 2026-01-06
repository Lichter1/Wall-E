import { useState } from 'react';

const modules = [
  {
    id: 'module1',
    title: 'Minkowski Diagrams',
    subtitle: 'Lorentz Transformations',
    icon: '📊',
    category: 'Special Relativity'
  },
  {
    id: 'module2',
    title: 'Four-Velocity',
    subtitle: 'Speed Through Spacetime',
    icon: '⚡',
    category: 'Special Relativity'
  },
  {
    id: 'module3',
    title: 'Time Dilation',
    subtitle: 'Length Contraction',
    icon: '⏱️',
    category: 'Special Relativity'
  },
  {
    id: 'module4',
    title: 'Twin Paradox',
    subtitle: 'Worldlines & Proper Time',
    icon: '👥',
    category: 'Special Relativity'
  },
  {
    id: 'module5',
    title: 'Spacetime Curvature',
    subtitle: 'Embedding Diagrams',
    icon: '🌀',
    category: 'General Relativity'
  },
  {
    id: 'module6',
    title: 'Gravitational Time',
    subtitle: 'GPS & Gravity Wells',
    icon: '🛰️',
    category: 'General Relativity'
  },
  {
    id: 'module7',
    title: 'Combined Effects',
    subtitle: 'SR + GR Together',
    icon: '🌌',
    category: 'General Relativity'
  }
];

export default function Navigation({ currentModule, onModuleChange }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <nav className={`bg-gray-900 border-r border-gray-700 transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} flex flex-col`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        {!isCollapsed && (
          <div>
            <h1 className="text-xl font-bold text-spacetime-gold">
              Spacetime Explorer
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Interactive Relativity Visualizations
            </p>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="mt-2 p-2 hover:bg-gray-800 rounded transition-colors w-full text-gray-400"
          title={isCollapsed ? 'Expand' : 'Collapse'}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      {/* Module List */}
      <div className="flex-grow overflow-y-auto">
        {!isCollapsed && (
          <div className="p-2">
            {/* Special Relativity */}
            <div className="mb-4">
              <div className="text-xs font-semibold text-gray-500 uppercase px-2 py-1">
                Special Relativity
              </div>
              {modules.filter(m => m.category === 'Special Relativity').map((module, index) => (
                <button
                  key={module.id}
                  onClick={() => onModuleChange(index)}
                  className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${
                    currentModule === index
                      ? 'bg-spacetime-blue text-white'
                      : 'hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{module.icon}</span>
                    <div>
                      <div className="font-medium text-sm">{module.title}</div>
                      <div className="text-xs opacity-75">{module.subtitle}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* General Relativity */}
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase px-2 py-1">
                General Relativity
              </div>
              {modules.filter(m => m.category === 'General Relativity').map((module, index) => {
                const moduleIndex = index + 4; // Offset for GR modules
                return (
                  <button
                    key={module.id}
                    onClick={() => onModuleChange(moduleIndex)}
                    className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${
                      currentModule === moduleIndex
                        ? 'bg-spacetime-purple text-white'
                        : 'hover:bg-gray-800 text-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{module.icon}</span>
                      <div>
                        <div className="font-medium text-sm">{module.title}</div>
                        <div className="text-xs opacity-75">{module.subtitle}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="p-2 space-y-2">
            {modules.map((module, index) => (
              <button
                key={module.id}
                onClick={() => onModuleChange(index)}
                className={`w-full p-2 rounded-lg transition-colors ${
                  currentModule === index
                    ? 'bg-spacetime-blue text-white'
                    : 'hover:bg-gray-800 text-gray-400'
                }`}
                title={module.title}
              >
                <span className="text-xl">{module.icon}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        {!isCollapsed && (
          <div className="text-xs text-gray-500 text-center">
            <p>Educational visualization tool</p>
            <p className="mt-1">Natural units: c = G = 1</p>
          </div>
        )}
      </div>
    </nav>
  );
}
