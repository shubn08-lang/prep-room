'use client';

import LightRays from './LightRays';

// Sits behind the hero content and never blocks clicks
export default function HeroRays() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: -10, pointerEvents: 'none' }}>
      <LightRays
        raysOrigin="top-center"
        raysColor="#ffffff"
        raysSpeed={1}
        lightSpread={0.5}
        rayLength={3}
        glow={0.6}
        haze={0.25}
        followMouse
        mouseInfluence={0.1}
        opacity={0.45}
      />
    </div>
  );
}
