import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { decodeImage } from '../decoder';

const payload='  繁體中文 🚗\nhttps://example.com/a?x=%20&y=2#section  ';
test('production static app generates exact PNG and SVG, no requests when operating', async ({page, context})=>{
  const calls:string[]=[];
  page.on('request', req=>calls.push(req.url()));
  await page.goto('/');
  const initial=await page.getByRole('textbox').count(); expect(initial).toBe(1);
  const nonlocal=calls.filter(x=>!x.startsWith('http://127.0.0.1:4173/')); expect(nonlocal).toEqual([]);
  await context.setOffline(true);
  const input=page.locator('#payload');
  const pngButton=page.getByRole('button',{name:'下載 PNG'});
  await expect(pngButton).toBeDisabled();
  const marker=calls.length;
  await input.fill(payload);
  await expect(pngButton).toBeEnabled();
  const [png]=await Promise.all([page.waitForEvent('download'),pngButton.click()]);
  expect(png.suggestedFilename()).toBe('plain-qrcode.png');
  const pngData=await readFile((await png.path())!);
  expect(decodeImage(pngData)).toBe(payload);
  const [svg]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'下載 SVG'}).click()]);
  const svgSource=await readFile((await svg.path())!,'utf8');
  expect(svgSource).not.toContain('example.com');
  const raster=await page.evaluate(async svgText=>{
    const img=new Image(); const url=URL.createObjectURL(new Blob([svgText],{type:'image/svg+xml'}));
    try {
      img.src=url; await img.decode();
      const canvas=document.createElement('canvas'); canvas.width=img.width*8;canvas.height=img.height*8;
      const ctx=canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;ctx.drawImage(img,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/png').split(',')[1];
    } finally { URL.revokeObjectURL(url); }
  },svgSource);
  expect(decodeImage(Buffer.from(raster,'base64'))).toBe(payload);
  await input.fill('a'.repeat(5000));
  await expect(pngButton).toBeDisabled();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('#qr')).toBeHidden();
  await page.getByRole('button',{name:'清除'}).click();
  await expect(input).toHaveValue('');
  await expect(page.getByRole('alert')).toBeHidden();
  expect(calls.slice(marker).filter(x=>/^https?:/.test(x))).toEqual([]);
});
test('markup is data not executable; reset on reload',async({page})=>{
  await page.goto('/');
  const input=page.locator('#payload');
  await input.fill('<img src="https://example.invalid/p" onerror="window.qrInjected=1"><script>window.qrInjected=1</script>');
  await expect(page.getByRole('button',{name:'下載 PNG'})).toBeEnabled();
  expect(await page.locator('img[src*="example.invalid"]').count()).toBe(0);
  expect(await page.evaluate(()=>Reflect.has(window,'qrInjected'))).toBe(false);
  await page.reload();
  await expect(input).toHaveValue('');
  await expect(page.locator('#qr')).toBeHidden();
});
test('mobile layout does not overflow',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/');
  await page.locator('#payload').fill('繁體中文測試');
  await expect(page.locator('#qr')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
