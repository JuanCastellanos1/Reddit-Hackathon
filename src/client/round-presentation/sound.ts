const files = {
  meow: 'meow',
  sniff: 'sniff',
  escaped: 'victory',
  caught: 'loss',
} as const;
const preferenceKey = 'hide-the-duck:mute';

type Cue = keyof typeof files;

async function loadClips(audio: AudioContext) {
  const clips = new Map<Cue, AudioBuffer>();
  await Promise.all((Object.keys(files) as Cue[]).map(async (cue) => {
    const response = await fetch('/duck-sfx/' + files[cue] + '.mp3');
    if (!response.ok) throw new Error('Could not load sound');
    clips.set(cue, await audio.decodeAudioData(await response.arrayBuffer()));
  }));
  return clips;
}

export function createSound() {
  let audio: AudioContext | undefined;
  let clips: Promise<Map<Cue, AudioBuffer>> | undefined;
  let running: Promise<void> | undefined;
  let active: AudioBufferSourceNode | undefined;
  let request = 0;
  let enabled = true;

  try {
    enabled = window.localStorage.getItem(preferenceKey) !== 'true';
  } catch {
    // Embedded browsers can restrict storage.
  }

  function stop() {
    if (!active) return;
    active.stop();
    active = undefined;
  }

  function unlock() {
    if (!enabled) return;
    try {
      audio ??= new AudioContext();
      if (audio.state !== 'running') running = audio.resume().catch(() => {});
      clips ??= loadClips(audio).catch(() => {
        clips = undefined;
        return new Map<Cue, AudioBuffer>();
      });
    } catch {
      // Audio is optional when a browser does not support Web Audio.
    }
  }

  return {
    isEnabled: () => enabled,
    unlock,
    toggle() {
      enabled = !enabled;
      request++;
      if (enabled) unlock();
      else stop();
      try {
        window.localStorage.setItem(preferenceKey, String(!enabled));
      } catch {
        // The current game can still be muted.
      }
      return enabled;
    },
    async play(cue: Cue) {
      if (!enabled || !audio || !clips) return;
      const playing = ++request;
      const requestedAt = performance.now();
      const [sounds] = await Promise.all([clips, running]);
      const clip = sounds.get(cue);
      if (!clip || request !== playing || audio.state !== 'running' || performance.now() - requestedAt > 400) return;
      stop();
      const source = audio.createBufferSource();
      source.buffer = clip;
      source.connect(audio.destination);
      source.onended = () => {
        source.disconnect();
        if (active === source) active = undefined;
      };
      source.start();
      active = source;
    },
  };
}
