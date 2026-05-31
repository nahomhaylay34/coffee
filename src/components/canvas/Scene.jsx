import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll, Float, Sparkles, PerspectiveCamera } from "@react-three/drei";
import CoffeeScene from "./CoffeeScene";

export default function Scene() {
  return (
    <div className="canvas-container" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100vh',
      zIndex: -1,
      pointerEvents: 'none'
    }}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={35} />
        <color attach="background" args={["#0c0a09"]} />
        <fog attach="fog" args={["#0c0a09", 5, 15]} />
        
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow />
        
        <CoffeeScene />
        
        <Sparkles count={200} scale={10} size={1} speed={0.4} color="#a67c52" />
      </Canvas>
    </div>
  );
}
