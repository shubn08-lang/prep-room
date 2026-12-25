'use client';

import StarBorder from './StarBorder';

export default function StarEdge({ radius = 999 }) {
  return (
    <StarBorder
      as="span"
      aria-hidden="true"
      color="#ffffff"
      trailColor="#ffffff"
      duration={4}
      direction="clockwise"
      stars={1}
      trailLength={0.3}
      thickness={1}
      radius={radius}
      glow={0.6}
      hover="lap"
      sparkle={false}
      clickPulse
      theme="dark"
      backgroundColor="transparent"
      borderColor="transparent"
      style={{ position: 'absolute', inset: 0, padding: 0, borderRadius: 'inherit' }}
    />
  );
}
