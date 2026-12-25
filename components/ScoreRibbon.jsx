'use client';

import ActivityRibbon from './ActivityRibbon';
import './ScoreRibbon.css';

export default function ScoreRibbon({ points }) {
  return (
    <div className="score-ribbon">
      <ActivityRibbon
        label="Interview score"
        unit="out of 100"
        data={points.map((p) => ({ label: p.label, value: p.score }))}
        color="#0d9488"
        width="100%"
        height={180}
      />
    </div>
  );
}