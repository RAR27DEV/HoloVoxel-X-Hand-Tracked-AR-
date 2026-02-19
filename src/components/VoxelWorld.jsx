
import React, { useState, useCallback } from 'react';
import { Instances, Instance } from '@react-three/drei';

const VoxelWorld = ({ voxels }) => {
    return (
        <group>
            {/* Solid Fill */}
            <Instances range={1000}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial color="#0000ff" transparent opacity={0.6} />
                {voxels.map((v, i) => (
                    <Instance key={`solid-${i}`} position={[v.x, v.y, v.z]} />
                ))}
            </Instances>

            {/* Wireframe Outline */}
            <Instances range={1000}>
                <boxGeometry args={[1.002, 1.002, 1.002]} /> {/* Slightly larger to avoid z-fighting */}
                <meshBasicMaterial color="#00ffff" wireframe />
                {voxels.map((v, i) => (
                    <Instance key={`wire-${i}`} position={[v.x, v.y, v.z]} />
                ))}
            </Instances>
        </group>
    );
};

export default VoxelWorld;
