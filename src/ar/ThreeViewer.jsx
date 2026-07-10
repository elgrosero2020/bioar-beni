import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Center,
  Environment,
  OrbitControls,
  useGLTF,
} from '@react-three/drei';

function CapybaraModel() {
  const modelRef = useRef(null);
  const { scene } = useGLTF('/models/Capybara.glb');

  useFrame((_, delta) => {
    if (!modelRef.current) return;

    modelRef.current.rotation.y += delta * 0.15;
  });

  return (
    <Center>
      <primitive
        ref={modelRef}
        object={scene}
        scale={0.65}
        rotation={[0, Math.PI / 2, 0]}
      />
    </Center>
  );
}

function LoadingModel() {
  return (
    <mesh>
      <sphereGeometry args={[0.35, 24, 24]} />
      <meshStandardMaterial color="#22c55e" wireframe />
    </mesh>
  );
}

function ThreeViewer() {
  return (
    <main className="h-screen w-full bg-slate-950">
      <Canvas
        camera={{
          position: [0, 1.5, 7],
          fov: 45,
        }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 8, 5]} intensity={2.5} />

        <Suspense fallback={<LoadingModel />}>
          <CapybaraModel />
          <Environment preset="forest" />
        </Suspense>

        <OrbitControls
          enablePan={false}
          minDistance={4}
          maxDistance={10}
        />
      </Canvas>
    </main>
  );
}

useGLTF.preload('/models/Capybara.glb');

export default ThreeViewer;