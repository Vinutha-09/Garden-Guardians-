// Musical recipes for Web Audio synthesized garden themes (MIDI note numbers)
// Bright pastoral melody for daytime, mysterious lullaby for night, tense march for boss

export const MUSIC_THEMES = {
  menu: {
    bpm: 112,
    leadWave: 'triangle',
    bassWave: 'sine',
    melody: [
      72, null, 76, 79, 81, null, 79, 76,
      74, null, 77, 79, 76, null, 72, null,
      69, null, 72, 76, 79, null, 76, 72,
      74, null, 76, 74, 72, null, null, null,
    ],
    bass: [
      48, null, null, 55, 53, null, null, 55,
      50, null, null, 55, 48, null, null, 55,
      45, null, null, 52, 53, null, null, 55,
      50, null, 55, null, 48, null, null, null,
    ],
    harmony: [
      64, null, 67, null, 65, null, 69, null,
      62, null, 67, null, 64, null, 67, null,
      60, null, 64, null, 65, null, 69, null,
      62, null, 67, null, 64, null, null, null,
    ],
  },
  day: {
    bpm: 122,
    leadWave: 'triangle',
    bassWave: 'triangle',
    melody: [
      72, 74, 76, null, 79, null, 76, 74,
      72, null, 69, null, 72, null, null, null,
      74, 76, 77, null, 81, null, 79, 77,
      76, null, 74, null, 72, null, null, null,
      76, 79, 81, null, 84, null, 81, 79,
      77, null, 76, 74, 72, null, 74, null,
      76, null, 74, 72, 69, null, 71, null,
      72, null, null, null, 79, null, null, null,
    ],
    bass: [
      48, null, 55, null, 52, null, 55, null,
      45, null, 52, null, 48, null, 52, null,
      50, null, 57, null, 53, null, 57, null,
      55, null, 59, null, 48, null, 55, null,
      48, null, 55, null, 57, null, 55, null,
      53, null, 57, null, 48, null, 55, null,
      50, null, 55, null, 45, null, 55, null,
      48, null, 55, null, 48, null, null, null,
    ],
    harmony: [
      64, null, null, 64, 67, null, null, 67,
      60, null, null, 60, 64, null, null, 64,
      62, null, null, 62, 65, null, null, 65,
      67, null, null, 67, 64, null, null, 64,
      67, null, null, 67, 69, null, null, 69,
      65, null, null, 65, 64, null, null, 64,
      62, null, null, 62, 67, null, null, 67,
      64, null, null, 64, 67, null, null, null,
    ],
  },
  night: {
    bpm: 108,
    leadWave: 'sine',
    bassWave: 'triangle',
    melody: [
      69, null, 72, 76, 75, null, 72, null,
      69, null, 71, 72, 67, null, null, null,
      65, null, 69, 72, 74, null, 72, 69,
      68, null, 71, null, 69, null, null, null,
    ],
    bass: [
      45, null, null, 52, 48, null, null, 52,
      45, null, null, 52, 43, null, null, 50,
      41, null, null, 48, 45, null, null, 48,
      40, null, 47, null, 45, null, null, null,
    ],
    harmony: [
      60, null, 64, null, 60, null, 63, null,
      60, null, 64, null, 59, null, 62, null,
      57, null, 60, null, 57, null, 60, null,
      56, null, 59, null, 60, null, null, null,
    ],
  },
  boss: {
    bpm: 138,
    leadWave: 'sawtooth',
    bassWave: 'square',
    melody: [
      57, null, 60, 62, 63, 62, 60, null,
      57, null, 60, 64, 63, null, 60, 59,
      57, null, 62, 65, 64, 62, 60, null,
      59, null, 62, 60, 57, null, null, null,
    ],
    bass: [
      45, 45, null, 45, 48, null, 45, null,
      45, 45, null, 45, 44, null, 43, null,
      41, 41, null, 41, 45, null, 48, null,
      40, 40, 43, null, 45, null, 45, null,
    ],
    harmony: [
      null, 64, null, 64, null, 65, null, 64,
      null, 64, null, 67, null, 65, null, 64,
      null, 65, null, 69, null, 65, null, 64,
      null, 64, null, 62, null, 60, null, null,
    ],
  },
};

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
