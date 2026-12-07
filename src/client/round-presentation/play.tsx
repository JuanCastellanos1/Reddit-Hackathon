import { useEffect, useRef, useState } from 'react';
import type { Tally } from '../../shared/community-reveal/contracts.ts';
import type { HideResponse, RoundView } from '../../shared/daily-round/contracts.ts';
import { Board } from './board.tsx';
import { readGuestHide, request, saveGuestHide } from './client.ts';
import { createSound } from './sound.ts';

export function Play({ view }: { view: RoundView }) {
  const { round, guest } = view;
  const guestKey = 'hide-the-duck:guest:' + round.id;
  const [hide, setHide] = useState(() => view.hide ?? (guest ? readGuestHide(guestKey) : null));
  const [step, setStep] = useState<number | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [failure, setFailure] = useState('');
  const [audio, setAudio] = useState<'off' | 'loading' | 'on' | 'unavailable'>('off');
  const [sound] = useState(createSound);
  const [tally, setTally] = useState<Tally | null>(null);
  const [tallyError, setTallyError] = useState(false);
  const [tallyRevision, setTallyRevision] = useState(0);
  const pending = useRef(false);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const complete = hide !== null && step === null;
  const chosen = round.scene.spots.find(({ id }) => id === hide?.spotId);
  const currentSearch = typeof step === 'number' && step >= 0
    ? round.scene.spots.find(({ id }) => id === hide?.checkedSpotIds[step])
    : undefined;

  useEffect(() => {
    if (!hide || step === null) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = step < 0
      ? (audio === 'on' ? 780 : reducedMotion ? 125 : 420)
      : (reducedMotion ? (audio === 'on' ? 330 : 125) : 540);
    const timer = window.setTimeout(() => {
      const next = step + 1;
      if (next < hide.checkedSpotIds.length) {
        sound.play('sniff');
        setStep(next);
      } else {
        sound.play(hide.outcome);
        setStep(null);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [audio, hide, step, sound]);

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
      setStep(-1);
      setHide(result.hide);
      sound.play('meow');
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'The connection dropped. Try again.');
      setActive(null);
    } finally {
      pending.current = false;
    }
  }

  async function toggleSound() {
    if (audio !== 'on') setAudio('loading');
    try {
      setAudio(await sound.toggle() ? 'on' : 'off');
    } catch {
      setAudio('unavailable');
    }
  }

  const clue = complete ? (hide.outcome === 'caught' ? round.scene.caughtLine : round.scene.retreatLine)
    : currentSearch ? 'The cat checks the ' + currentSearch.label.toLowerCase() + '…'
      : hide ? 'Here comes the cat…' : round.clue;
  const count = tally?.spots.find(({ spotId }) => spotId === hide?.spotId)?.count ?? 0;

  return (
    <article className="game">
      <header className="game-header">
        <div>
          <p className="edition">Day {round.number} <span>·</span> {round.scene.title}</p>
          <h1>Hide the Duck</h1>
        </div>
        <button className="sound-button" type="button" aria-pressed={audio === 'on'} disabled={audio === 'loading'} onClick={() => { void toggleSound(); }}>
          {audio === 'loading' ? 'Loading sound…' : audio === 'on' ? 'Sound on' : 'Sound off'}
        </button>
      </header>
      {audio === 'unavailable' && <p className="muted-note" role="status">Sound is unavailable on this device.</p>}
      <div className="clue" role="status">
        <img src="/duck-art/cat-r1.webp" alt="" />
        <p>{clue}</p>
      </div>
      {!complete && <p className="instructions">{hide ? 'Keep very, very quiet.' : 'Tap a marked spot to hide.'}</p>}
      <Board
        scene={round.scene}
        active={active}
        result={hide}
        step={step}
        tally={tally}
        busy={active !== null && hide === null}
        onHide={(spotId) => { void chooseSpot(spotId); }}
      />
      {failure && <p className="error-message" role="alert">{failure}</p>}
      {complete && (
        <section className="result" aria-label="Round result">
          <h2 ref={resultTitle} tabIndex={-1}>{hide.outcome === 'caught' ? 'The cat found you!' : 'The duck escaped!'}</h2>
          <p className="chosen-spot">{chosen?.label}</p>
          {guest ? <p>Guest round completed. Sign in on Reddit to join the crowd tally.</p>
           : tally ? (
             <>
               <p>{tally.totalHides === 1 ? 'You’re the first to hide today.' : count + ' of ' + tally.totalHides + ' players chose your spot.'}</p>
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
            onClick={() => { setStep(-1); sound.play('meow'); }}
          >
            Replay the search
          </button>
        </section>
      )}
    </article>
  );
}
