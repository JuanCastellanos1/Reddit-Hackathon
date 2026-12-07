const files = {
  meow: 'meow',
  sniff: 'sniff',
  escaped: 'victory',
  caught: 'loss',
} as const;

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
  let clips: Map<Cue, AudioBuffer> | undefined;
  let active: AudioBufferSourceNode | undefined;
  let enabled = false;

  function stop() {
    if (!active) return;
    active.stop();
    active = undefined;
  }

  return {
    async toggle() {
      if (enabled) {
        enabled = false;
        stop();
        return false;
      }
      audio ??= new AudioContext();
      await audio.resume();
      if (audio.state !== 'running') throw new Error('Sound could not start');
      clips ??= await loadClips(audio);
      enabled = true;
      return true;
    },
    play(cue: Cue) {
      if (!enabled || !audio || audio.state !== 'running') return;
      const clip = clips?.get(cue);
      if (!clip) return;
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
