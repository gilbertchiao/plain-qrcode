import { BinaryBitmap, DecodeHintType, HybridBinarizer, QRCodeReader, RGBLuminanceSource } from '@zxing/library';
import { PNG } from 'pngjs';

export function decodeImage(bytes: Buffer): string {
  const image = PNG.sync.read(bytes);
  const luminances = new Uint8ClampedArray(image.width*image.height);
  for (let i=0;i<luminances.length;i++) luminances[i]=image.data[i*4];
  const bitmap=new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(luminances,image.width,image.height)));
  // This contract test decodes clean, aligned digital artwork, not a photo.
  return new QRCodeReader().decode(bitmap,new Map([[DecodeHintType.PURE_BARCODE,true]])).getText();
}
