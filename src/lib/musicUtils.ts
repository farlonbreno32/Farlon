const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function transposeChord(chord: string, semitones: number): string {
  if (!chord) return chord;

  // Match root note and accidental
  const match = chord.match(/^([A-G][#b]?)(.*)/);
  if (!match) return chord;

  let root = match[1];
  const suffix = match[2];

  // Normalize flats to sharps for simplicity
  if (root.endsWith('b')) {
    const flatMap: { [key: string]: string } = {
      'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
    };
    root = flatMap[root] || root;
  }

  const index = notes.indexOf(root);
  if (index === -1) return chord;

  let newIndex = (index + semitones) % 12;
  if (newIndex < 0) newIndex += 12;

  return notes[newIndex] + suffix;
}
