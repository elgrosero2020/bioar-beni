import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';

function Cube() {
  const cubeRef = useRef(null);

  useFrame((_, delta) => {
    if (!cubeRef.current) return;

    cubeRef.current.rotation.x += delta * 0.5;
    cubeRef.current.rotation.y += delta * 0.7;
  });

  return (
    <mesh ref={cubeRef}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="#22c55e" />
    </mesh>
  );
}

function ThreeViewer() {
  return (
    <main className="h-screen w-full bg-slate-950">
      <Canvas camera={{ position: [0, 0, 5] }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 5, 5]} intensity={2} />
        <Cube />
      </Canvas>
    </main>
  );
}

export default ThreeViewer;