// Rotating accent palette so each project gets a visually distinct colour on
// the board and calendar. Indices cycle, so an unbounded number of projects
// still get a stable, repeatable colour.
export const PROJECT_ACCENTS = [
  '#2563eb', // blue
  '#7c3aed', // violet
  '#0891b2', // cyan
  '#0f766e', // teal
  '#f59e0b', // amber
  '#e11d48', // rose
  '#475569', // slate
];

export function pickAccent(index: number): string {
  return PROJECT_ACCENTS[((index % PROJECT_ACCENTS.length) + PROJECT_ACCENTS.length) % PROJECT_ACCENTS.length];
}
