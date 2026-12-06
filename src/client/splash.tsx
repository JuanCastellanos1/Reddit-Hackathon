import './index.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import { scenes } from '../shared/scene-catalog/catalog.ts';

export function Splash() {
  const scene = scenes.find(({ id }) => id === context.postData?.sceneId) ?? scenes[0]!;
  return (
    <main className="preview">
      <img className="preview-plate" src={scene.preview} alt="" />
      <div className="preview-card">
        <p className="edition">{scene.title}</p>
        <h1>Hide the Duck</h1>
        <button className="primary" type="button" onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}>
          Play
        </button>
      </div>
    </main>
  );
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<Splash />);
