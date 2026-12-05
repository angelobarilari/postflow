export async function contactSheet(images: Uint8Array[]): Promise<Buffer> {
  const { default: sharp } = await import('sharp');
  const width = 432,
    height = 540,
    columns = 5;
  const layers = await Promise.all(
    images.map(async (image, index) => ({
      input: await sharp(image).resize(width, height).png().toBuffer(),
      left: (index % columns) * width,
      top: Math.floor(index / columns) * height,
    })),
  );
  return sharp({
    create: {
      width: columns * width,
      height: Math.ceil(images.length / columns) * height,
      channels: 3,
      background: '#F7F8F4',
    },
  })
    .composite(layers)
    .jpeg({ quality: 92 })
    .toBuffer();
}
