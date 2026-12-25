'use client';

import { useEffect, useState } from 'react';
import Galaxy from './Galaxy';
import DepthText from './DepthText';
import './VerveIntro.css';

export default function VerveIntro() {
  const [stage, setStage] = useState('checking');

  useEffect(() => {
    const root = document.documentElement;
    const finish = () => {
      root.dataset.intro = 'done'; // lets the hero start its entrance
      setStage('done');
    };

    setStage('playing');
    const leave = setTimeout(() => setStage('leaving'), 3000);
    const remove = setTimeout(finish, 3500);
    return () => {
      clearTimeout(leave);
      clearTimeout(remove);
    };
  }, []);

  if (stage === 'done') return null;

  return (
    <div className={`verve-intro ${stage === 'leaving' ? 'verve-intro--leaving' : ''}`}>
      {stage !== 'checking' && (
        <Galaxy density={1} glowIntensity={0.3} flareIntensity={1} starSpeed={0.5} mouseRepulsion clickWarp />
      )}
      <div className="verve-intro__center">
        <div className="verve-intro__text">
          <DepthText
            text="Verve"
            layers={34}
            depth={2.4}
            depthColor="#7c3aed"
            hoverPush={0.5}
            tilt={7.5}
            smoothing={0.14}
            perspective={900}
            orbitSpeed={0.35}
            fontSize="clamp(3rem, 12vw, 7rem)"
            fontWeight={900}
          />
        </div>
      </div>
    </div>
  );
}