export type TextBox = {
  left: number;
  top: number;
  width: number;
  maxHeight: number;
  size: number;
  bold: boolean;
  color: string;
};

export function escapeMarkup(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Uses the host's Arial font. Missing font/setup must be addressed before another host is adopted. */
export async function renderText(value: string, box: TextBox) {
  const { default: sharp } = await import('sharp');
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${box.color}">${escapeMarkup(value)}</span>`,
      font: `Arial ${box.bold ? 'Bold ' : ''}${box.size}`,
      width: box.width,
      dpi: 72,
      rgba: true,
      wrap: 'word-char',
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  if (info.height > box.maxHeight || info.width > box.width)
    throw new Error('TEXT_OVERFLOW: shorten the copy; text was not truncated or shrunk.');
  return { input: data, left: box.left, top: box.top };
}
