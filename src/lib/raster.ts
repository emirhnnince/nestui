/** Client-side SVG to transparent PNG, WebP, and ICO rasterizer using HTML5 Canvas. */

async function svgToCanvas(svgString: string, pxSize: number): Promise<HTMLCanvasElement> {
  const normalized = svgString.includes('currentColor')
    ? svgString.replaceAll('currentColor', '#38bdf8')
    : svgString;

  const blob = new Blob([normalized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = pxSize;
    canvas.height = pxSize;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, pxSize, pxSize);
      ctx.drawImage(img, 0, 0, pxSize, pxSize);
    }
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadRasterIcon(
  svgString: string,
  filename: string,
  format: 'png' | 'webp' | 'ico',
  pxSize = 96
): Promise<void> {
  const canvas = await svgToCanvas(svgString, format === 'ico' ? 64 : pxSize);

  const mime = format === 'webp' ? 'image/webp' : 'image/png';
  const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.95));
  if (!pngBlob) return;

  let outBlob = pngBlob;
  if (format === 'ico') {
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
    const icoHeader = new Uint8Array(22);
    const dv = new DataView(icoHeader.buffer);
    dv.setUint16(0, 0, true); // reserved
    dv.setUint16(2, 1, true); // ICO type
    dv.setUint16(4, 1, true); // 1 image
    icoHeader[6] = 64; // width
    icoHeader[7] = 64; // height
    icoHeader[8] = 0; // palette
    icoHeader[9] = 0; // reserved
    dv.setUint16(10, 1, true); // color planes
    dv.setUint16(12, 32, true); // bpp
    dv.setUint32(14, pngBytes.length, true);
    dv.setUint32(18, 22, true); // offset
    outBlob = new Blob([icoHeader, pngBytes], { type: 'image/x-icon' });
  }

  const url = URL.createObjectURL(outBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.${format}`;
  a.click();
  URL.revokeObjectURL(url);
}
