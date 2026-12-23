import './style.css';
import { encode, draw, dimensions, toSvg, png, utf8, type Matrix, type Ecc, type Scale } from './qr';
import { saveImage, copyImage } from './platform';

function el<T extends HTMLElement>(id: string): T {
  const value = document.getElementById(id);
  if (!value) throw new Error('Missing UI control');
  return value as T;
}
const input=el<HTMLTextAreaElement>('payload'),ecc=el<HTMLSelectElement>('ecc'),scale=el<HTMLSelectElement>('scale');
const canvas=el<HTMLCanvasElement>('qr'),placeholder=el('placeholder'),error=el('error'),status=el('status');
const version=el('version'),size=el('dimensions'),count=el('byte-count');
const savePng=el<HTMLButtonElement>('save-png'),saveSvg=el<HTMLButtonElement>('save-svg'),copy=el<HTMLButtonElement>('copy');
const buttons=[savePng,saveSvg,copy];
let matrix: Matrix | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let generation = 0;
let busy = false;
function reset() {
  matrix=null; generation++; canvas.width=canvas.height=1; canvas.hidden=true; placeholder.hidden=false;
  version.textContent='尚未產生'; size.textContent='— × — px';
  error.hidden=true; error.textContent=''; status.textContent='';
  for(const button of buttons) button.disabled=true;
}
function updateCount(): boolean {
  try { count.textContent=`${utf8(input.value).length.toLocaleString('en-US')} UTF-8 bytes`; return true; }
  catch { count.textContent='無法編碼'; error.textContent='輸入包含無法編碼的 Unicode 字元。'; error.hidden=false; return false; }
}
function render() {
  reset();
  if (!updateCount() || input.value === '') return;
  try {
    matrix=encode(input.value, ecc.value as Ecc);
    const s=Number(scale.value) as Scale;
    draw(canvas,matrix,s);
    const d=dimensions(matrix,s);
    size.textContent=`${d} × ${d} px · ${s} px/module`;
    version.textContent=`Version ${matrix.version} · ${matrix.ecc}`;
    canvas.hidden=false; placeholder.hidden=true;
    for(const button of buttons) button.disabled=busy;
  } catch(e) {
    reset();
    error.textContent=e instanceof Error ? e.message : '無法產生 QR Code。';
    error.hidden=false;
  }
}
function schedule() {
  clearTimeout(timer);
  reset(); updateCount();
  timer=setTimeout(render,120);
}
input.addEventListener('input',schedule);
ecc.addEventListener('change',render);
scale.addEventListener('change',render);
el('clear').addEventListener('click',()=>{clearTimeout(timer); input.value=''; reset(); updateCount(); input.focus();});
async function perform(kind:'png'|'svg'|'copy') {
  if (!matrix || busy) return;
  const current=generation;
  busy=true; buttons.forEach(b=>b.disabled=true);
  try {
    if(kind==='copy') {
      await copyImage(png(canvas));
      if(generation===current) status.textContent='已複製圖片。';
    } else {
      const blob=kind==='png' ? await png(canvas) : new Blob([toSvg(matrix)],{type:'image/svg+xml;charset=utf-8'});
      if(generation!==current) return;
      const ok=await saveImage(blob,kind);
      if(generation===current) status.textContent=ok?'已匯出圖片。':'已取消儲存。';
    }
  } catch {
    if(generation===current) status.textContent=kind==='copy'?'無法複製圖片，請改用下載 PNG。':'匯出失敗，請重試或選擇其他儲存位置。';
  } finally {
    busy=false; buttons.forEach(b=>b.disabled=!matrix);
  }
}
savePng.addEventListener('click',()=>void perform('png'));
saveSvg.addEventListener('click',()=>void perform('svg'));
copy.addEventListener('click',()=>void perform('copy'));
// Avoid retaining input restored by browser autofill or history traversal.
input.value=''; reset(); updateCount();
window.addEventListener('pageshow',event=>{if(event.persisted){clearTimeout(timer);input.value='';reset();updateCount();}});
