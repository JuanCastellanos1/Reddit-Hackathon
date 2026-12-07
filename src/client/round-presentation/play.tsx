import { useEffect, useRef, useState } from 'react';
import type { Tally } from '../../shared/community-reveal/contracts.ts';
import type { HideResponse, RoundView } from '../../shared/daily-round/contracts.ts';
import { Board } from './board.tsx';
import { readGuestHide, request, saveGuestHide } from './client.ts';
import { createSound } from './sound.ts';

type SearchBeat = { phase: 'arrival' } | { phase: 'approach' | 'inspect'; index: number };

export function Play({ view }: { view: RoundView }) {
  const { round, guest } = view;
  const guestKey = 'hide-the-duck:guest:' + round.id;
  const [hide, setHide] = useState(() => view.hide ?? (guest ? readGuestHide(guestKey) : null));
  const [beat, setBeat] = useState<SearchBeat | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [failure, setFailure] = useState('');
  const [sound] = useState(createSound);
  const [audioEnabled, setAudioEnabled] = useState(sound.isEnabled);
  const [tally, setTally] = useState<Tally | null>(null);
  const [tallyError, setTallyError] = useState(false);
  const [tallyRevision, setTallyRevision] = useState(0);
  const pending = useRef(false);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const complete = hide !== null && beat === null;
  const chosen = round.scene.spots.find(({ id }) => id === hide?.spotId);
  const searchIndex = beat && beat.phase !== 'arrival' ? beat.index : null;
  const searchId = searchIndex === null ? undefined : hide?.checkedSpotIds[searchIndex];
  const currentSearch = round.scene.spots.find(({ id }) => id === searchId);
  const inspecting = beat?.phase === 'inspect';

  useEffect(() => {
    if (!hide || !beat) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const durations = { arrival: 1400, approach: reducedMotion ? 260 : 500, inspect: 1000 };
    const timer = window.setTimeout(() => {
      if (beat.phase === 'arrival') {
        setBeat({ phase: 'approach', index: 0 });
      } else if (beat.phase === 'approach') {
        void sound.play('sniff');
        setBeat({ phase: 'inspect', index: beat.index });
      } else if (beat.index + 1 < hide.checkedSpotIds.length) {
        setBeat({ phase: 'approach', index: beat.index + 1 });
      } else {
        void sound.play(hide.outcome);
        setBeat(null);
      }
    }, durations[beat.phase]);
    return () => window.clearTimeout(timer);
  }, [hide, beat, sound]);

  useEffect(() => {
    if (!complete || guest) return;
    const controller = new AbortController();
    void request<Tally>('/api/round/community', { signal: controller.signal }).then(
      (value) => {
        setTally(value);
        setTallyError(false);
      },
      () => { if (!controller.signal.aborted) setTallyError(true); },
    );
    return () => controller.abort();
  }, [complete, guest, tallyRevision]);

  useEffect(() => {
    if (complete && active) resultTitle.current?.focus({ preventScroll: true });
  }, [complete, active]);

  async function chooseSpot(spotId: string) {
    if (pending.current || hide) return;
    sound.unlock();
    pending.current = true;
    setActive(spotId);
    setFailure('');
    try {
      const result = await request<HideResponse>('/api/round/hide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spotId }),
      });
      if (result.guest) saveGuestHide(guestKey, result.hide);
      setHide(result.hide);
      startSearch();
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'The connection dropped. Try again.');
      setActive(null);
    } finally {
      pending.current = false;
    }
  }

  function startSearch() {
    setBeat({ phase: 'arrival' });
    void sound.play('meow');
  }

  const clue = complete ? (hide.outcome === 'caught' ? round.scene.caughtLine : round.scene.retreatLine)
    : currentSearch ? (inspecting ? 'Sniffing the ' : 'Heading to the ') + currentSearch.label.toLowerCase() + '…'
      : hide ? 'Here comes the cat…' : round.clue;
  const count = tally?.spots.find(({ spotId }) => spotId === hide?.spotId)?.count ?? 0;

  return (
    <article className="game" data-scene={round.scene.id}>
      <header className="game-header">
        <img className="brand-icon" src="/duck-art/duck-icon.png" alt="" width="44" height="44" />
        <div>
          <h1>Hide the Duck</h1>
          <p className="edition">Day {round.number} <span>·</span> {round.scene.title}</p>
        </div>
        <button className="sound-button" type="button" aria-pressed={audioEnabled} onClick={() => setAudioEnabled(sound.toggle())}>
          Sound {audioEnabled ? 'on' : 'off'}
        </button>
      </header>
      <div className="game-layout">
        <div className="guide">
          {!hide && (
            <p className="instructions">
              <span className="spot-badge" aria-hidden="true"><span className="duck-glyph" /></span>
              Tap a marked spot to hide.
            </p>
          )}
          <div className="clue" role="status">
            <img src="/duck-art/cat-r1.webp" alt="" />
            <p>{clue}</p>
            {searchIndex !== null && <span className="search-count">Spot {searchIndex + 1} of 2</span>}
          </div>
        </div>
        <Board
          scene={round.scene}
          active={active}
          result={hide}
          complete={complete}
          searchId={searchId}
          inspecting={inspecting}
          tally={tally}
          busy={active !== null && hide === null}
          onHide={(spotId) => { void chooseSpot(spotId); }}
        />
        {failure && <p className="error-message" role="alert">{failure}</p>}
        {complete && (
          <section className="result" data-outcome={hide.outcome} aria-label="Round result">
            <h2 ref={resultTitle} tabIndex={-1}>{hide.outcome === 'caught' ? 'The cat found you!' : 'The duck escaped!'}</h2>
            <p className="chosen-spot">{chosen?.label}</p>
            {guest ? <p>Guest round completed. Sign in on Reddit to join the crowd tally.</p>
            : tally ? (
              <>
                <p>{tally.totalHides === 1 ? 'You’re the first to hide today.' : count + ' of ' + tally.totalHides + ' players chose your spot.'}</p>
                <h3>Where Reddit hid</h3>
                <ul className="count-list" aria-label="Community hides by spot">
                  {round.scene.spots.map((spot) => (
                    <li key={spot.id} data-selected={spot.id === hide.spotId}>
                      <span>{spot.label}</span><strong>{tally.spots.find(({ spotId }) => spotId === spot.id)?.count ?? 0}</strong>
                    </li>
                  ))}
                </ul>
              </>
            ) : tallyError ? (
              <button type="button" className="text-button" onClick={() => setTallyRevision((previous) => previous + 1)}>
                Reload community results
              </button>
            ) : <p role="status">Loading where Reddit hid…</p>}
            <button
              type="button"
              className="text-button"
              onClick={() => { sound.unlock(); startSearch(); }}
            >
              Replay the search
            </button>
          </section>
        )}
      </div>
    </article>
  );
}
