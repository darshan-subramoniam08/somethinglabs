// Scientific lighting rig: soft key, cool fill, emissive hub glow.
// Designed to make metallic materials read well without harsh contrast.

export function SceneLights() {
  return (
    <>
      {/* Warm ambient — minimal, let PBR materials show their depth */}
      <ambientLight intensity={0.18} color="#8fa8c4" />

      {/* Key light — main directional with soft shadows */}
      <directionalLight
        castShadow
        position={[6, 12, 6]}
        intensity={1.8}
        color="#f0f4ff"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
        shadow-radius={3}
      />

      {/* Cool fill — separates the disk from the background */}
      <directionalLight position={[-6, 2, -4]} intensity={0.5} color="#2255aa" />

      {/* Rim light — accentuates metal edges */}
      <directionalLight position={[0, -2, -8]} intensity={0.3} color="#4488cc" />

      {/* Disk hub glow — subtle cyan point light blooms with postprocessing */}
      <pointLight
        position={[0, 0.1, 0]}
        intensity={0.6}
        color="#22d3ee"
        distance={2.5}
        decay={2}
      />
    </>
  )
}
