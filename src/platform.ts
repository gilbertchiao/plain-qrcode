import { isTauri } from '@tauri-apps/api/core';

export async function saveImage(blob: Blob, ext: 'png' | 'svg'): Promise<boolean> {
  const filename = `plain-qrcode.${ext}`;
  if (isTauri()) {
    const { save } = await import('@tauri-apps/plugin-dialog');
    const path = await save({ defaultPath: filename, filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
    if (!path) return false;
    const { writeFile } = await import('@tauri-apps/plugin-fs');
    await writeFile(path, new Uint8Array(await blob.arrayBuffer()));
    return true;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
export async function copyImage(blobPromise: Promise<Blob>): Promise<void> {
  if (isTauri()) {
    const { writeImage } = await import('@tauri-apps/plugin-clipboard-manager');
    await writeImage(new Uint8Array(await (await blobPromise).arrayBuffer()));
    return;
  }
  if (!navigator.clipboard?.write || typeof ClipboardItem !== 'function') throw new Error('不支援圖片剪貼簿。');
  // Construct the item in the original user gesture (also important for Safari).
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
}
