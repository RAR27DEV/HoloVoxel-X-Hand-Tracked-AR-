import React, { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';

const HandCursor = ({ landmarksRef, onPinch, onRotate, voxels }) => {
    const cursorRef = useRef();
    const [pinching, setPinching] = useState(false);
    const { scene } = useThree(); // Access scene to find World group

    // Direct World Position helper
    const worldPos = useRef(new Vector3());

    const smoothPosition = useRef(new Vector3(0, 0, 0));
    const lastPinchTime = useRef(0);
    const lastLeftHand = useRef({ x: null, y: null });

    useFrame(({ viewport }) => {
        const data = landmarksRef.current;
        const landmarksList = data?.landmarks || [];
        const handednessList = data?.handedness || [];

        // Hide if no hands
        if (landmarksList.length === 0) {
            if (cursorRef.current) cursorRef.current.visible = false;
            return;
        }

        // --- HAND IDENTIFICATION ---
        let rightHandLandmarks = null;
        let leftHandLandmarks = null;

        landmarksList.forEach((landmarks, index) => {
            const label = handednessList[index]?.[0]?.categoryName;
            if (label === 'Right') rightHandLandmarks = landmarks;
            if (label === 'Left') leftHandLandmarks = landmarks;
        });

        // Fallback
        if (!rightHandLandmarks && landmarksList.length === 1 && !leftHandLandmarks) {
            rightHandLandmarks = landmarksList[0];
        }

        // --- RIGHT HAND: Interaction ---
        if (rightHandLandmarks) {
            if (cursorRef.current) cursorRef.current.visible = true;

            const indexTip = rightHandLandmarks[8];
            const thumbTip = rightHandLandmarks[4];

            // 1. Update Cursor (Screen Space Local)
            const x = -(indexTip.x - 0.5) * viewport.width;
            const y = -(indexTip.y - 0.5) * viewport.height;
            const z = 0; // Relative to HandGroup

            const targetPos = new Vector3(x, y, z);
            smoothPosition.current.lerp(targetPos, 0.4);
            cursorRef.current.position.copy(smoothPosition.current);

            // 2. Pinch Logic (Trigger on Release / Falling Edge)
            const distance = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
            // Thresholds
            const isPinching = distance < 0.05;
            const isReleasing = distance > 0.08; // Hysteresis
            const now = Date.now();

            if (isPinching) {
                if (!pinching) {
                    setPinching(true); // Visual feedback: Ready (Red)
                }
            } else if (isReleasing) {
                if (pinching) {
                    // RELEASED: Trigger Action here
                    // Check Cooldown to prevent double-firing from jitter
                    if (now - lastPinchTime.current > 500) {
                        lastPinchTime.current = now;

                        // Execute Action
                        if (cursorRef.current) {
                            // 1. Get GLOBAL position of cursor
                            cursorRef.current.getWorldPosition(worldPos.current);

                            // 2. Convert to LOCAL position relative to "World" group
                            const worldGroup = scene.getObjectByName('World');
                            if (worldGroup) {
                                // Transform Global -> Local
                                const localPos = worldGroup.worldToLocal(worldPos.current.clone());

                                const cx = Math.round(localPos.x);
                                const cy = Math.round(localPos.y);
                                const cz = Math.round(localPos.z);

                                const exists = voxels.find(v => v.x === cx && v.y === cy && v.z === cz);

                                if (exists) {
                                    onPinch(new Vector3(cx, cy, cz), 'REMOVE');
                                } else {
                                    onPinch(new Vector3(cx, cy, cz), 'PLACE');
                                }
                            }
                        }
                    }
                    setPinching(false); // Reset state
                }
            }
        } else {
            if (cursorRef.current) cursorRef.current.visible = false;
        }

        // --- LEFT HAND: Rotation ---
        if (leftHandLandmarks) {
            const indexTip = leftHandLandmarks[8];
            const thumbTip = leftHandLandmarks[4];
            const distance = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
            const isPinching = distance < 0.05;

            if (isPinching) {
                const currentX = -(indexTip.x - 0.5) * viewport.width;
                const currentY = -(indexTip.y - 0.5) * viewport.height;

                if (lastLeftHand.current.x !== null) {
                    const deltaX = currentX - lastLeftHand.current.x;
                    const deltaY = currentY - lastLeftHand.current.y;
                    onRotate(deltaX * 3, deltaY * 3);
                }
                lastLeftHand.current = { x: currentX, y: currentY };
            } else {
                lastLeftHand.current = { x: null, y: null };
            }
        } else {
            lastLeftHand.current = { x: null, y: null };
        }
    });

    return (
        <group>
            <mesh ref={cursorRef}>
                <boxGeometry args={[0.3, 0.3, 0.3]} />
                <meshBasicMaterial
                    color={pinching ? "#ff0000" : "#ffff00"}
                    wireframe
                />
            </mesh>
            {pinching && <pointLight position={smoothPosition.current} distance={3} intensity={5} color={pinching ? "#ff0000" : "#ffff00"} />}
        </group>
    );
};

export default HandCursor;
