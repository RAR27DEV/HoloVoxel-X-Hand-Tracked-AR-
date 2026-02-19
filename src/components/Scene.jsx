
import React, { useState, Suspense, useRef, useEffect } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Grid, Hud, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import HandCursor from './HandCursor';
import HandSkeleton from './HandSkeleton';
import VoxelWorld from './VoxelWorld';

const Scene = ({ landmarksRef }) => {
    const [voxels, setVoxels] = useState([]);

    const handlePinch = (position, mode) => {
        // Snap to grid
        const x = Math.round(position.x);
        const y = Math.round(position.y);
        const z = Math.round(position.z);

        setVoxels((prev) => {
            const exists = prev.find(v => v.x === x && v.y === y && v.z === z);

            if (mode === 'REMOVE') {
                if (exists) return prev.filter(v => v !== exists);
            } else if (mode === 'PLACE') {
                if (!exists) return [...prev, { x, y, z, color: '#0000ff' }];
            }
            return prev;
        });
    };

    const worldRef = useRef();
    const controlsRef = useRef();
    const handGroupRef = useRef();

    const handleRotate = (deltaAzimuth, deltaPolar) => {
        if (worldRef.current) {
            // Rotate the OBJECT (World Group)
            // Azimuth (Horizontal drag) -> Rotate around Y
            worldRef.current.rotation.y += deltaAzimuth;

            // Polar (Vertical drag) -> Rotate around X
            worldRef.current.rotation.x += deltaPolar;
        }
    };

    const ScreenSpaceHands = () => {
        const { camera } = useThree();
        useFrame(() => {
            if (handGroupRef.current) {
                // Copy camera position and rotation logic
                // Update HandGroup position/quaternion to match Camera every frame.
                handGroupRef.current.position.copy(camera.position);
                handGroupRef.current.quaternion.copy(camera.quaternion);

                // Move them slightly forward so they aren't clipped
                handGroupRef.current.translateZ(-10);
            }
        });
        return (
            <group ref={handGroupRef}>
                <HandSkeleton landmarksRef={landmarksRef} />
                <HandCursor landmarksRef={landmarksRef} onPinch={handlePinch} onRotate={handleRotate} voxels={voxels} />
            </group>
        );
    };

    return (
        <Canvas camera={{ position: [0, 0, 10], fov: 50 }} gl={{ alpha: true }} style={{ background: 'transparent' }}>
            {/* Lights - Global */}
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />

            {/* HAND VISUALS (SYNCED TO CAMERA) */}
            <ScreenSpaceHands />

            {/* VOXEL WORLD (WORLD SPACE) */}
            <group ref={worldRef} name="World">
                <VoxelWorld voxels={voxels} />
            </group>

            {/* Effects */}
            <EffectComposer>
                <Bloom luminanceThreshold={0} luminanceSmoothing={0.9} height={300} intensity={1.5} />
            </EffectComposer>

            <OrbitControls ref={controlsRef} makeDefault enableRotate={false} />
        </Canvas>
    );
};

export default Scene;
