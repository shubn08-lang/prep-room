'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import themeDrop from '@/lib/themeDrop';
import SquishSwitch from './SquishSwitch';
import Icon from './Icon';

export default function ThemeSwitch({ onDark = false }) {
  const [dark, setDark] = useState(true);

  // Keeps every switch on the page showing the same theme
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains('dark'));
    read();
    const watcher = new MutationObserver(read);
    watcher.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => watcher.disconnect();
  }, []);

  const change = (next) => {
    themeDrop(next, () => {
      // flushSync moves the switch before the browser pictures the new theme
      flushSync(() => setDark(next));
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('theme', next ? 'dark' : 'light');
      } catch {}
    });
  };

  return (
    <span className={'inline-flex items-center gap-2 ' + (onDark ? 'text-white' : 'text-ink')}>
      <Icon name={dark ? 'moon' : 'sun'} className="h-4 w-4" />
      <SquishSwitch
        checked={dark}
        onChange={change}
        ariaLabel="Dark mode"
        trackColor="#252528"
        trackOnColor="#f5f5f5"
        width={48}
        height={26}
        radius={13}
        speed={50}
        stretch={36}
        hoverScale={1.035}
        colorDuration={320}
      />
    </span>
  );
}