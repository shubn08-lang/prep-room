'use client';

import { useEffect, useRef, useState } from 'react';

// Public site key (safe to keep in the code).
const SITE_KEY = '0x4AAAAAAFT_hsr9d14T35I3';
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

// The check runs on the live site only, so local work is never locked out.
const ENABLED = process.env.NODE_ENV === 'production';

export default function TurnstileGate({ children }) {
  const [passed, setPassed] = useState(!ENABLED);
  const [failed, setFailed] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (passed) return undefined;
    let widget;
    const render = () => {
      if (widget !== undefined || !box.current || !window.turnstile) return;
      widget = window.turnstile.render(box.current, {
        sitekey: SITE_KEY,
        theme: 'auto',
        callback: () => setPassed(true),
        'error-callback': () => setFailed(true),
      });
    };

    let script = document.querySelector(`script[src="${SCRIPT}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = SCRIPT;
      script.async = true;
      document.head.appendChild(script);
    }
    const onError = () => setFailed(true);
    script.addEventListener('load', render);
    script.addEventListener('error', onError);
    render();

    return () => {
      script.removeEventListener('load', render);
      script.removeEventListener('error', onError);
      if (widget !== undefined) window.turnstile.remove(widget);
    };
  }, [passed]);

  if (passed) return children;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-lg font-semibold">Checking that you are human</p>
      <div ref={box} />
      {failed && (
        <p className="text-sm text-muted">
          The check didn&rsquo;t load. Refresh the page to try again.
        </p>
      )}
    </main>
  );
}
