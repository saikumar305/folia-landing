// Keep manual breaks and split oversized words only at grapheme boundaries.
export const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
