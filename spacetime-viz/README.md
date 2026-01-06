# Interactive Spacetime Visualization Tool

A comprehensive, web-based educational tool for visualizing the effects of Special and General Relativity on the fabric of spacetime. Built with React, Three.js, and KaTeX.

## Overview

This interactive application provides intuitive, accurate visualizations with real-time mathematical feedback, allowing users to develop physical intuition for relativistic phenomena across seven interconnected modules.

## Features

### Special Relativity Modules

1. **Minkowski Diagrams & Lorentz Transformations**
   - Visualize coordinate transformations between inertial frames
   - Interactive event placement and dragging
   - Light cones and calibration hyperbolas
   - Real-time calculation of invariant intervals

2. **Four-Velocity & Speed Through Spacetime**
   - Velocity circle diagram showing constant magnitude
   - Component breakdown visualization
   - Demonstrates why nothing moves faster than light

3. **Time Dilation & Length Contraction**
   - Animated clocks showing time dilation
   - Visual length contraction demonstration
   - Light clock visualization explaining the mechanism

4. **Worldlines & Twin Paradox**
   - Path-dependent proper time visualization
   - Interactive twin paradox scenario
   - Demonstrates maximum proper time on inertial paths

### General Relativity Modules

5. **Spacetime Curvature**
   - 3D Flamm's paraboloid embedding visualization
   - Interactive mass and geodesic controls
   - ISCO and event horizon visualization

6. **Gravitational Time Dilation**
   - Clock tower visualization
   - GPS satellite example with SR + GR effects
   - Real-world applications

7. **Combined SR + GR Visualization**
   - Unified view of both theories
   - Orbital mechanics with time dilation
   - Complete relativistic picture

## Technical Stack

- **React 18+** - UI framework with functional components and hooks
- **Vite** - Fast build tool and dev server
- **Three.js** - 3D visualization for embedding diagrams
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for React Three Fiber
- **KaTeX** - Fast LaTeX math rendering
- **Tailwind CSS** - Utility-first styling

## Installation

```bash
cd spacetime-viz
npm install
```

## Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Build for Production

```bash
npm run build
npm run preview
```

## Usage

### Navigation

- Use the left sidebar to switch between modules
- Click module names to navigate
- Collapse/expand sidebar with the arrow button

### Controls

Each module includes:
- **Sliders**: Adjust parameters like velocity, mass, distance
- **Toggles**: Show/hide various visualization elements
- **Buttons**: Start/stop animations, reset states
- **Interactive Canvases**: Click to add events, drag to reposition

### Mathematical Display

- All modules include collapsible equation panels
- Equations update in real-time as parameters change
- Invariant quantities highlighted in gold
- Tooltips provide additional context

## Physics Background

### Natural Units

The application uses natural units where:
- Speed of light: **c = 1**
- Gravitational constant: **G = 1**
- Velocities expressed as fractions of c
- Geometric units for mass and distance

### Key Concepts

**Special Relativity:**
- Spacetime is a unified 4D structure
- Different observers use different coordinates for same events
- Spacetime interval is invariant: s² = c²t² - x²
- Nothing travels faster than light

**General Relativity:**
- Mass-energy curves spacetime geometry
- Objects follow geodesics (straightest paths) in curved spacetime
- Gravity is geometric, not a force
- Time runs slower in stronger gravitational fields

## Educational Features

- **Preset Scenarios**: Common examples pre-configured
- **Info Panels**: Key insights and takeaways for each module
- **Real-time Feedback**: See calculations update as you adjust parameters
- **Visual Clarity**: High-contrast dark theme optimized for diagrams

## Browser Compatibility

Modern browsers with WebGL support recommended:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Minimum screen width: 1024px (optimized for desktop)

## Performance

- 60 FPS animations on modern hardware
- Efficient canvas rendering with requestAnimationFrame
- Optimized Three.js geometries
- Debounced calculations where appropriate

## Physics Accuracy

All calculations use proper relativistic formulas:
- Lorentz transformations (exact)
- Schwarzschild metric for GR
- RK4 integration for geodesics
- No approximations unless explicitly labeled

## Contributing

This is an educational tool. Suggestions for improvements:
- Additional visualization modes
- More preset scenarios
- Accessibility enhancements
- Additional physics modules

## License

Educational use. Created as an interactive learning tool for Special and General Relativity.

## Credits

Physics formulations based on standard General Relativity textbooks:
- "Spacetime and Geometry" by Sean Carroll
- "Gravitation" by Misner, Thorne, and Wheeler
- "A First Course in General Relativity" by Bernard Schutz

## Acknowledgments

Built with modern web technologies to make relativistic physics accessible and intuitive for students and enthusiasts.

---

**Note**: This tool is for educational visualization. While physics calculations are accurate, embedding diagrams and some visualizations are conceptual aids and not literal representations of 4D spacetime.
