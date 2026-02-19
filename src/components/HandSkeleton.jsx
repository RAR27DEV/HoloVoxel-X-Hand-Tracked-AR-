
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three'; // Import THREE
import { HandLandmarker } from '@mediapipe/tasks-vision'; // Import HandLandmarker

const HandSkeleton = ({ landmarksRef }) => {
    // 21 points for hand landmarks
    const pointsRef = useRef([]);
    // Lines connecting landmarks
    const connections = HandLandmarker.HAND_CONNECTIONS;
    const linesRef = useRef([]);

    useFrame(({ viewport }) => {
        const data = landmarksRef.current;
        const landmarksList = data?.landmarks || [];

        // Reset all visible
        pointsRef.current.forEach(mesh => { if (mesh) mesh.visible = false; });
        linesRef.current.forEach(line => { if (line) line.visible = false; });

        if (landmarksList.length === 0) return;

        let globalPointIndex = 0;
        let globalLineIndex = 0;

        landmarksList.forEach((landmarks) => {
            // Update Points
            landmarks.forEach((landmark) => {
                const mesh = pointsRef.current[globalPointIndex];
                if (mesh) {
                    mesh.visible = true;
                    // Mirror X
                    const x = -(landmark.x - 0.5) * viewport.width;
                    const y = -(landmark.y - 0.5) * viewport.height;
                    const z = 0;
                    mesh.position.set(x, y, z);
                }
                globalPointIndex++;
            });

            // Update Lines
            connections.forEach((connection) => {
                const line = linesRef.current[globalLineIndex];
                if (line) {
                    line.visible = true;
                    const start = landmarks[connection.start];
                    const end = landmarks[connection.end];
                    const points = [
                        new THREE.Vector3(-(start.x - 0.5) * viewport.width, -(start.y - 0.5) * viewport.height, 0),
                        new THREE.Vector3(-(end.x - 0.5) * viewport.width, -(end.y - 0.5) * viewport.height, 0)
                    ];
                    line.geometry.setFromPoints(points);
                }
                globalLineIndex++;
            });
        });
    });

    // Create meshes for up to 2 hands * 21 points = 42 points
    // To be safe, let's alloc enough.
    const maxHands = 2;
    const totalPoints = maxHands * 21;
    const totalLines = maxHands * connections.length;

    const sphereGeometry = useMemo(() => new THREE.SphereGeometry(0.04, 8, 8), []);
    const jointMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: '#00ff00', wireframe: true }), []);
    const lineMaterial = useMemo(() => new THREE.LineBasicMaterial({ color: '#00ffaa' }), []);

    return (
        <group>
            {Array.from({ length: totalPoints }).map((_, i) => (
                <mesh
                    key={`point-${i}`}
                    ref={el => pointsRef.current[i] = el}
                    geometry={sphereGeometry}
                    material={jointMaterial}
                />
            ))}
            {Array.from({ length: totalLines }).map((_, i) => (
                <line
                    key={`line-${i}`}
                    ref={el => linesRef.current[i] = el}
                    material={lineMaterial}
                >
                    <bufferGeometry />
                </line>
            ))}
        </group>
    );
};

export default HandSkeleton;
