import './index.css';
import './splash.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import { scenes } from '../shared/scene-catalog/catalog.ts';

export function Splash() {
  const scene = scenes.find(({ id }) => id === context?.postData?.sceneId) ?? scenes[0]!;
  return (
    <main className="preview" data-scene={scene.id}>
      <div className="preview-copy">
        <p className="preview-scene">{scene.title}</p>
        <h1>Hide the <em>Duck</em></h1>
        <p className="preview-instructions">Pick a hiding spot. See if the cat finds you.</p>
      </div>
      <div className="preview-art" aria-hidden="true">
        <img className="preview-plate" src={scene.image} alt="" />
        <img className="preview-cat" src="/duck-art/cat-r1.webp" alt="" />
        <img className="preview-duck" src="/duck-art/duck-r1.webp" alt="" />
      </div>
      <button className="preview-play" type="button" onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}>
        Play <span aria-hidden="true">→</span>
      </button>
    </main>
  );
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<Splash />);
