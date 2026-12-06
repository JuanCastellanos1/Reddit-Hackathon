import './index.css';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { RoundView } from '../shared/daily-round/contracts.ts';
import { request } from './round-presentation/client.ts';
import { Play } from './round-presentation/play.tsx';

type LoadingState = { state: 'loading' } | { state: 'loaded'; view: RoundView } | { state: 'error'; message: string };

export function Game() {
  const [loaded, setLoaded] = useState<LoadingState>({ state: 'loading' });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void request<RoundView>('/api/round', { signal: controller.signal }).then(
      (view) => { if (!controller.signal.aborted) setLoaded({ state: 'loaded', view }); },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setLoaded({ state: 'error', message: error instanceof Error ? error.message : 'The scene did not load.' });
        }
      },
    );
    return () => controller.abort();
  }, [retry]);

  if (loaded.state === 'loaded') return <Play view={loaded.view} />;
  return (
    <main className="loading-screen">
      <img src="/duck-art/duck-r1.webp" alt="" />
      <h1>Hide the Duck</h1>
      {loaded.state === 'error' ? (
        <>
          <p role="alert">{loaded.message}</p>
          <button type="button" className="primary" onClick={() => {
            setLoaded({ state: 'loading' });
            setRetry((previous) => previous + 1);
          }}>
            Try again
          </button>
        </>
      ) : <p role="status">Setting up the next hide…</p>}
    </main>
  );
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<StrictMode><Game /></StrictMode>);
