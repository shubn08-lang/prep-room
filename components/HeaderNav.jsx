'use client';

import GooeyNav from './GooeyNav';

const items = [
  { label: 'How it works', href: '#how' },
  { label: 'Features', href: '#features' },
  { label: 'Fairness', href: '#fair' }
];

export default function HeaderNav() {
  return <GooeyNav items={items} theme="dark" frame={false} />;
}