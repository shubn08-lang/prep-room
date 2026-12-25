// "The drop" theme transition, by TheUncoder.
// The new theme drops from the top going dark, and rises from the bottom going light.
const DURATION = 900;

const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out = (t) => 1 - Math.pow(1 - t, 3);

const sample = (fn) =>
  Array.from({ length: 49 }, (_, i) => ({ ...fn(i / 48), offset: i / 48 }));

export default function themeDrop(goingDark, apply) {
  const root = document.documentElement;

  // Instant switch without browser support, or with reduced motion
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply();
    return;
  }

  root.classList.add('vt-drop');
  const transition = document.startViewTransition(apply);

  transition.ready
    .then(() => {
      const options = { duration: DURATION, easing: 'linear', fill: 'both' };
      root.animate(
        sample((t) => ({
          transform: `translateY(${((goingDark ? -1 : 1) * (1 - out(t)) * 100).toFixed(2)}%)`,
        })),
        { ...options, pseudoElement: '::view-transition-new(root)' }
      );
      root.animate(
        sample((t) => ({ filter: `brightness(${(1 - 0.4 * inOut(t)).toFixed(3)})` })),
        { ...options, pseudoElement: '::view-transition-old(root)' }
      );
    })
    .catch(() => {}); // a skipped transition still switches the theme

  const done = () => root.classList.remove('vt-drop');
  transition.finished.then(done, done);
}
