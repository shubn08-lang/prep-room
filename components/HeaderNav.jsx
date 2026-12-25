'use client';

import { useEffect, useState } from 'react';
import GooeyNav from './GooeyNav';

const items = [
  { label: 'How it works', href: '#how' },
  { label: 'Features', href: '#features' },
  { label: 'Fairness', href: '#fair' }
];

export default function HeaderNav({ overHero = false }) {
  const [dark, setDark] = useState(true);

  // Follows the theme switch
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains('dark'));
    read();
    const watcher = new MutationObserver(read);
    watcher.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => watcher.disconnect();
  }, []);

  return (
    <GooeyNav
      items={items}
      theme={overHero || dark ? 'dark' : 'light'}
      frame={false}
    />
  );
}