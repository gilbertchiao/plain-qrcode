import { qrcodegen } from './vendor/qrcodegen';

export type Ecc = 'L' | 'M' | 'Q' | 'H';
export const quiet = 4;
export const scales = [4, 8, 12, 16] as const;
export type Scale = (typeof scales)[number];
export interface Matrix { readonly size: number; readonly version: number; readonly ecc: Ecc; module(x: number, y: number): boolean }
const levels = { L: qrcodegen.QrCode.Ecc.LOW, M: qrcodegen.QrCode.Ecc.MEDIUM, Q: qrcodegen.QrCode.Ecc.QUARTILE, H: qrcodegen.QrCode.Ecc.HIGH };

export function utf8(text: string): Uint8Array {
  // TextEncoder replaces isolated surrogate code units with U+FFFD; reject instead.
  for (const char of text) {
    const cp = char.codePointAt(0)!;
    if (cp >= 0xd800 && cp <= 0xdfff) throw new Error('輸入包含無法編碼的 Unicode 字元。');
  }
  return new TextEncoder().encode(text);
}
export function encode(text: string, ecc: Ecc): Matrix {
  if (text === '') throw new Error('請輸入文字。');
  // Even numeric mode cannot encode more than 7,089 characters.
  if (text.length > 7089) throw new Error('內容超過 QR Code 容量，請縮短內容。');
  const bytes = utf8(text);
  const nonAscii = bytes.length !== text.length || bytes.some(b => b > 127);
  const segs = nonAscii
    ? [qrcodegen.QrSegment.makeEci(26), qrcodegen.QrSegment.makeBytes(Array.from(bytes))]
    : qrcodegen.QrSegment.makeSegments(text);
  let qr: qrcodegen.QrCode;
  try {
    qr = qrcodegen.QrCode.encodeSegments(segs, levels[ecc], 1, 40, -1, false);
  } catch {
    throw new Error('內容超過目前錯誤修正等級的 QR Code 容量，請縮短內容或降低等級。');
  }
  return { size: qr.size, version: qr.version, ecc, module: (x, y) => qr.getModule(x, y) };
}
export function dimensions(matrix: Matrix, scale: Scale): number {
  if (!scales.includes(scale)) throw new Error('不支援的模組倍率。');
  return (matrix.size + 2 * quiet) * scale;
}
export function toSvg(matrix: Matrix): string {
  const full = matrix.size + 2 * quiet;
  const runs: string[] = [];
  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size;) {
      if (!matrix.module(x,y)) {x++; continue;}
      const start=x;
      while(x < matrix.size && matrix.module(x,y)) x++;
      runs.push(`M${start + quiet},${y + quiet}h${x-start}v1h-${x-start}z`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" width="${full}" height="${full}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${runs.join('')}"/></svg>`;
}
export function draw(canvas: HTMLCanvasElement, matrix: Matrix, scale: Scale): void {
  const size = dimensions(matrix,scale);
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('此裝置無法產生圖片。');
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,size,size);
  ctx.fillStyle = '#000';
  for (let y = 0; y < matrix.size; y++) for (let x = 0; x < matrix.size; x++)
    if (matrix.module(x,y)) ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);
}
export function png(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG 產生失敗。')), 'image/png'));
}
