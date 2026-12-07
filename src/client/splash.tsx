import './index.css';
import './splash.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import { scenes } from '../shared/scene-catalog/catalog.ts';

export function Splash() {
  const scene = scenes.find(({ id }) => id === context?.postData?.sceneId) ?? scenes[0]!;
  return (
    <main className="preview" data-scene={scene.id}>
      <div className="play-ticket">
        <header className="preview-heading">
          <img className="brand-icon" src="/duck-art/duck-icon.png" alt="" width="52" height="52" />
          <h1>Hide the Duck</h1>
        </header>
        <div className="preview-art">
          <img className="preview-plate" src={scene.image} alt="" />
          <img className="preview-cat" src="/duck-art/cat-r1.webp" alt="" />
          <img className="preview-duck" src="/duck-art/duck-r1.webp" alt="" />
          <p className="preview-scene">{scene.title}</p>
        </div>
        <div className="preview-action">
          <p>Hide the duck before the cat finds it.</p>
          <button className="preview-play" type="button" onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}>
            Play <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </main>
  );
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<Splash />);
