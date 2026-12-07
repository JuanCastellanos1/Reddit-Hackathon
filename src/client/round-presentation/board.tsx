import type { CSSProperties } from 'react';
import type { Tally } from '../../shared/community-reveal/contracts.ts';
import type { HideResult } from '../../shared/daily-round/contracts.ts';
import type { Scene, Spot } from '../../shared/scene-catalog/catalog.ts';

type BoardProps = {
  scene: Scene;
  active: string | null;
  result: HideResult | null;
  complete: boolean;
  searchId: string | undefined;
  inspecting: boolean;
  tally: Tally | null;
  busy: boolean;
  onHide: (spotId: string) => void;
};

function position(spot?: Spot): CSSProperties {
  return { left: String((spot?.x ?? 0.87) * 100) + '%', top: String((spot?.y ?? 0.91) * 100) + '%' };
}

export function Board({ scene, active, result, complete, searchId, inspecting, tally, busy, onHide }: BoardProps) {
  const chosen = scene.spots.find(({ id }) => id === (result?.spotId ?? active));
  const searched = scene.spots.find(({ id }) => id === searchId);
  const largest = Math.max(0, ...(tally?.spots.map(({ count }) => count) ?? []));
  const gag = result?.outcome === 'caught' ? scene.caughtLine : scene.retreatLine;

  return (
    <div className="stage" aria-label={scene.title} aria-busy={busy}>
      <img className="plate" src={scene.image} alt="" width="960" height="1200" />
      {scene.spots.map((spot) => {
        const count = tally?.spots.find(({ spotId }) => spotId === spot.id)?.count ?? 0;
        const selected = spot.id === chosen?.id;
        if (complete && (tally || selected)) {
          return (
            <span
              key={spot.id}
              className="spot-result"
              data-selected={selected}
              data-popular={count > 0 && count === largest}
              title={tally ? spot.label + ': ' + count + (count === 1 ? ' hide' : ' hides') : spot.label}
              aria-hidden="true"
              style={position(spot)}
            >
              {tally ? count : <span className="duck-glyph" />}
            </span>
          );
        }
        if (complete) return null;
        return (
          <button
            key={spot.id}
            className="spot-button"
            type="button"
            aria-label={'Hide at the ' + spot.label.toLowerCase()}
            title={spot.label}
            style={position(spot)}
            data-selected={selected}
            data-searching={spot.id === searchId}
            data-inspecting={inspecting && spot.id === searchId}
            disabled={busy || result !== null}
            onClick={() => onHide(spot.id)}
          >
            <span className="spot-badge" aria-hidden="true"><span className="duck-glyph" /></span>
          </button>
        );
      })}
      <img
        className={'cat sprite' + (searched ? ' is-searching' : '')}
        src="/duck-art/cat-r1.webp"
        style={position(searched ?? (complete && result?.outcome === 'caught' ? chosen : undefined))}
        alt=""
      />
      <img
        className={'duck sprite' + (result && !complete ? ' duck-hidden' : '')}
        src="/duck-art/duck-r1.webp"
        style={position(complete ? chosen : { id: 'start', label: '', x: 0.43, y: 0.94 })}
        alt=""
      />
      {complete && <div className="popup" aria-hidden="true">{gag}</div>}
    </div>
  );
}
