// Scientific lighting rig designed for metallic materials + dark backgrounds.
// Hub glow is intentionally excluded here — it is a dynamic component in RotationalScene.

export function SceneLights() {
  return (
    <>
      {/* Warm ambient — minimal, let PBR materials show depth */}
      <ambientLight intensity={0.12} color="#7a9cbf" />

      {/* Key light — main directional with crisp soft shadows */}
      <directionalLight
        castShadow
        position={[6, 12, 6]}
        intensity={2.0}
        color="#eef2ff"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />

      {/* Cool fill — separates disk from background */}
      <directionalLight position={[-6, 2, -4]} intensity={0.4} color="#1a3a7a" />

      {/* Strong rim light from below-back — accentuates edges, lifts silhouette */}
      <directionalLight position={[0, -3, -10]} intensity={0.8} color="#3b82f6" />

      {/* Secondary rim — opposite side for separation */}
      <directionalLight position={[4, -1, -8]} intensity={0.35} color="#4466bb" />
    </>
  )
}
