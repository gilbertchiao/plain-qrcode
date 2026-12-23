import { describe, it, expect } from 'vitest';
import { PNG } from 'pngjs';
import { decodeImage } from './decoder';
import { dimensions, encode, quiet, scales, toSvg, utf8, type Ecc } from '../src/qr';

const payloads = ['ABC123','https://example.com/path?a=1&b=%E5%AD%97#section','繁體中文測試 🚗','   前後空白  ','A\nB\r\nC','  ','ＡＢＣ ＆ ＃','<script>alert(1)</script>','e\u0301 é','👨‍👩‍👧‍👦'];
function renderTestPng(text: string, level: Ecc) {
  const qr=encode(text,level); const scale=8;const w=dimensions(qr,scale);
  const png=new PNG({width:w,height:w});
  png.data.fill(255);
  for(let y=0;y<qr.size;y++)for(let x=0;x<qr.size;x++)if(qr.module(x,y))
    for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){
      const p=(((y+quiet)*scale+dy)*w+(x+quiet)*scale+dx)*4;
      png.data[p]=png.data[p+1]=png.data[p+2]=0;
    }
  return PNG.sync.write(png);
}
describe('QR core',()=>{
  for(const level of ['L','M','Q','H'] as const) {
    it.each(payloads)(`round trips ${level}: %s`, text=>expect(decodeImage(renderTestPng(text,level))).toBe(text));
  }
  it('does not silently replace malformed Unicode',()=> {
    expect(()=>utf8('\ud800')).toThrow();
    expect(utf8('🚗').length).toBe(4);
  });
  it('rejects empty but accepts whitespace',()=>{
    expect(()=>encode('','M')).toThrow(); expect(encode(' ','M').size).toBeGreaterThanOrEqual(21);
  });
  it('supports maximum numeric Version 40 L and rejects overflow',()=>{
    expect(encode('1'.repeat(7089),'L').version).toBe(40);
    expect(()=>encode('1'.repeat(7090),'L')).toThrow();
    expect(()=>encode('a'.repeat(3000),'L')).toThrow();
    expect(()=>encode('😀'.repeat(900),'H')).toThrow();
  });
  it('honors exact ECC and integer scaling',()=>{
    for(const ecc of ['L','M','Q','H'] as const) {
      const q=encode('hello',ecc); expect(q.ecc).toBe(ecc);
      for(const scale of scales) expect(dimensions(q,scale)).toBe((q.size+8)*scale);
    }
  });
  it('outputs clean SVG paths only; no payload or unsafe markup',()=>{
    const svg=toSvg(encode('<img src=evil onerror=alert(1)>','M'));
    expect(svg).toMatch(/^<svg /); expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).not.toContain('onerror'); expect(svg).not.toContain('evil'); expect(svg).not.toContain('<script');
  });
});
