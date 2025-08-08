# 🧠 Interactive 3D Brain

An interactive 3D web application that simulates a transparent brain with thousands of animated neurons, built with Three.js.

## Features

### 🎯 Main Functionalities
- **Transparent Brain**: 3D transparent sphere representing the brain
- **Animated Neurons**: Up to 10,000 neurons evenly distributed within the volume
- **Smooth Animations**: Gentle movement, pulsing with a breathing effect
- **Interactivity**: Hover to enlarge neurons
- **Dynamic Connections**: White lines connecting the closest neurons
- **Real-Time Controls**: Dynamically adjust the number of neurons and connections

### 🎮 Interface Controls
- **Neuron Count**: Slider to adjust from 100 to 10,000 neurons
- **Connections per Neuron**: Control from 1 to 10 connections per neuron
- **Animation Speed**: Adjust from 0.1x to 2.0x normal speed

### 🎨 Visual Features
- **Realistic Lighting**: Multiple light sources for depth
- **Transparency Effects**: Translucent materials for the brain
- **Fluid Animation**: 60 FPS with performance optimizations
- **Camera Controls**: Zoom, rotation, and smooth movement with damping

### ⚡ Performance Optimizations
- **InstancedMesh**: Efficiently handle thousands of neurons
- **Shared Geometries**: Geometry reuse for better performance
- **LOD (Level of Detail)**: Automatic adjustment based on distance
- **Frustum Culling**: Render only visible elements

## 🚀 Installation & Usage

### Requirements
- Modern web browser with WebGL support
- Internet connection (to load Three.js from CDN)

### Running the App
1. Open the `index.html` file in your browser
2. Wait for the 3D scene to load
3. Use the sliders to adjust parameters
4. Interact with the mouse to explore the scene

### Camera Controls
- **Left click + drag**: Rotate view
- **Scroll**: Zoom in/out
- **Right click + drag**: Pan (move the view)

## 🛠️ Technologies Used
- **Three.js**: 3D graphics engine for the web
- **WebGL**: Hardware acceleration for 3D rendering
- **JavaScript ES6+**: Application logic
- **CSS3**: Interface styling and animations
- **HTML5**: Page structure

## 📁 Project Structure

```
project/
├── index.html          
├── js/
│   └── brain3d.js     
└── README.md          
```

## 🎯 Technical Features

### Implemented Optimizations
- **Instanced Rendering**: Allows rendering thousands of objects efficiently
- **Frustum Culling**: Only renders elements within the field of view
- **LOD System**: Reduces geometric complexity based on distance
- **Memory Management**: Efficient memory handling for large numbers of objects

### Visual Effects
- **Neuron Pulsing**: Breathing effect using sinusoidal functions
- **Hover Effects**: Interactivity with visual feedback
- **Dynamic Connections**: Lines updated in real time
- **Realistic Lighting**: Multiple light sources for depth

## 🔧 Customization

### Adjust Parameters
You can modify the following parameters in `js/brain3d.js`:

```javascript
// Brain configuration
this.brainRadius = 50;           // Brain radius
this.neuronCount = 2000;         // Initial number of neurons
this.connectionCount = 5;        // Connections per neuron
this.animationSpeed = 1.0;       // Animation speed
```

## 🔧 Add New Features
- New neuron types with different geometries
- Particle effects to simulate neural activity
- Ambient sounds synchronized with animation
- VR mode for immersive exploration

## 📊 Performance
The application is optimized to handle:
- **Up to 10,000 neurons** at 60 FPS
- **50,000 dynamic connections**
- **Smooth animations** with soft interpolation
- **Responsive interactivity** with instant feedback

## 🤝 Contributions
Contributions are welcome! Some ideas for improvement:
- Add more neuron types
- Implement sound effects
- Create alternative visualization modes
- Optimize for mobile devices
- Add data export

---

**Enjoy exploring the interactive 3D brain!** 🧠✨