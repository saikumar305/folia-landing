export const localFonts = [
  'Caveat',
  'Pacifico',
  'Dancing Script',
  'Permanent Marker',
  'Satisfy',
  'Bebas Neue',
  'Archivo Black',
  'Oswald',
  'Syne',
  'Fredoka',
  'Playfair Display',
  'DM Serif Display',
  'Plus Jakarta Sans',
  'Space Mono',
] as const;
export const fontGroups = {
  Sans: ['Arial', 'bold Arial', 'Plus Jakarta Sans'],
  Display: ['Bebas Neue', 'Archivo Black', 'Oswald', 'Syne', 'Fredoka'],
  Serif: ['italic Georgia', 'Georgia', 'Playfair Display', 'DM Serif Display'],
  Handwritten: ['Caveat', 'Pacifico', 'Dancing Script', 'Permanent Marker', 'Satisfy'],
  Mono: ['monospace', 'Space Mono'],
} as const;
export const fonts = [
  'italic Georgia',
  'Georgia',
  'Arial',
  'bold Arial',
  'monospace',
  ...localFonts,
] as const;
export type Typeface = (typeof fonts)[number];
const fallbacks: Record<keyof typeof fontGroups, string> = {
  Sans: 'sans-serif',
  Display: 'sans-serif',
  Serif: 'serif',
  Handwritten: 'cursive',
  Mono: 'monospace',
};
const fontFallback = Object.fromEntries(
  Object.entries(fontGroups).flatMap(([group, members]) =>
    members.map((f) => [f, fallbacks[group as keyof typeof fontGroups]]),
  ),
) as Record<Typeface, string>;
export function fontSpec(font: Typeface, size: number) {
  const style = font.startsWith('italic ') ? 'italic ' : font.startsWith('bold ') ? 'bold ' : '';
  const family = font.slice(style.length);
  return (
    style + size + 'px ' + (family === 'monospace' ? family : `"${family}", ${fontFallback[font]}`)
  );
}
