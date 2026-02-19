
import React, { useState } from 'react';
import Scene from './components/Scene';
import HandTracker from './components/HandTracker';
import './App.css';

function App() {
  const landmarksRef = React.useRef([]);
  // UI needs a state to update "Status", but we throttle it or use a separate signal to avoid lagging the 3D scene
  const [isTracking, setIsTracking] = useState(false);

  return (
    <div className="App">
      <HandTracker onHandsDetected={(result) => {
        // Result is { landmarks, handedness }
        if (result && result.landmarks && result.landmarks.length > 0) {
          landmarksRef.current = result; // Store full object
          if (!isTracking) setIsTracking(true);
        } else {
          landmarksRef.current = { landmarks: [], handedness: [] };
          if (isTracking) setIsTracking(false);
        }
      }} />
      <div className="scene-container">
        <Scene landmarksRef={landmarksRef} />
      </div>
      <div className="ui-overlay">
        <h1>HoloVoxel Builder</h1>
        <div className="instructions">
          <p>👆 <strong>Telunjuk (Index)</strong>: Arahkan Kursor</p>
          <p>👌 <strong>Cubit (Pinch)</strong>: Pasang/Hapus Blok</p>
        </div>
        <div className="status">
          {isTracking ? <span style={{ color: '#00ffcc' }}>Tangan Terdeteksi ✅</span> : <span style={{ color: 'red' }}>Mencari Tangan... ✋</span>}
        </div>
      </div>
    </div>
  );
}

export default App;
