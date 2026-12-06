type Sound = 'hide' | 'search' | 'escaped' | 'caught';

const sounds: Record<Sound, { start: number; end: number; time: number; type: OscillatorType }> = {
  hide: { start: 390, end: 195, time: 0.16, type: 'triangle' },
  search: { start: 150, end: 92, time: 0.12, type: 'triangle' },
  escaped: { start: 466, end: 698, time: 0.24, type: 'sine' },
  caught: { start: 255, end: 86, time: 0.27, type: 'triangle' },
};

export function createSound() {
  let audio: AudioContext | undefined;
  let enabled = false;

  function play(cue: Sound) {
    if (!enabled || !audio || audio.state !== 'running') return;
    try {
      const sound = sounds[cue];
      const wave = audio.createOscillator();
      const volume = audio.createGain();
      const now = audio.currentTime;

      wave.type = sound.type;
      wave.frequency.setValueAtTime(sound.start, now);
      wave.frequency.exponentialRampToValueAtTime(sound.end, now + sound.time);
      volume.gain.setValueAtTime(0.001, now);
      volume.gain.linearRampToValueAtTime(0.13, now + 0.026);
      volume.gain.exponentialRampToValueAtTime(0.001, now + sound.time);
      wave.connect(volume).connect(audio.destination);
      wave.start(now);
      wave.stop(now + sound.time);
    } catch {
      enabled = false;
    }
  }

  return {
    async toggle() {
      if (enabled) {
        enabled = false;
        return false;
      }
      audio ??= new AudioContext();
      await audio.resume();
      enabled = audio.state === 'running';
      if (enabled) play('hide');
      return enabled;
    },
    play,
  };
}
