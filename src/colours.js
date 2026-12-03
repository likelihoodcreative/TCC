// ---------- colour palette and presets ----------
// The TCC palette. Presets are every background (solid, 2- or 3-colour gradient) and ink pairing whose
// contrast is at least MIN_CONTRAST (WCAG AA for normal text) everywhere along the background.
const PAL_BG=['#E9E4DA','#EB5E2D','#F999A3','#646FFC'];
const PAL_INK=['#070B1D','#0D0D0D','#2F0409'];
const MIN_CONTRAST=4.5;
const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const relLum=h=>{const [r,g,b]=hexRGB(h).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*r+0.7152*g+0.0722*b};
const contrast=(a,b)=>{const x=relLum(a),y=relLum(b);return(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
const mixHex=(a,b,t)=>'#'+hexRGB(a).map((v,i)=>Math.round(v+(hexRGB(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
// lowest contrast of the ink against the gradient, sampled along it
function worstContrast(ink,stops){let m=99;
  for(let s=0;s<stops.length-1;s++)for(let t=0;t<=1;t+=0.1)m=Math.min(m,contrast(ink,mixHex(stops[s],stops[s+1],t)));
  return stops.length===1?contrast(ink,stops[0]):m}
const PRESETS=(()=>{const out=[],B=PAL_BG;
  const add=stops=>PAL_INK.forEach(ink=>{const c=worstContrast(ink,stops);if(c>=MIN_CONTRAST)out.push({stops,ink,c})});
  B.forEach(a=>add([a]));
  B.forEach(a=>B.forEach(b=>{if(a!==b)add([a,b])}));
  B.forEach(a=>B.forEach(b=>B.forEach(c=>{if(a!==b&&b!==c&&a!==c)add([a,b,c])})));
  return out})();
function pickPresets(){ // two solid, two 2-colour, two 3-colour, in random order
  const pick=(list,n)=>{const l=list.slice(),o=[];while(l.length&&o.length<n)o.push(l.splice(Math.floor(Math.random()*l.length),1)[0]);return o};
  const ok=window.STOPS_OK||(()=>true); // a tool can rule some backgrounds out
  const by=k=>PRESETS.filter(p=>p.stops.length===k&&ok(p.stops));
  return pick([...pick(by(1),2),...pick(by(2),2),...pick(by(3),2)],6)}
function applyPreset(p){
  S.bgMode=String(p.stops.length);S.bg=p.stops[0];if(p.stops[1])S.bg2=p.stops[1];if(p.stops[2])S.bg3=p.stops[2];S.ink=p.ink;
  syncUI();if(typeof processPhoto==='function')processPhoto();render();save()}
function showPresets(){
  const el=$('presets');el.innerHTML='';
  pickPresets().forEach(p=>{const b=document.createElement('button');b.type='button';b.className='preset';
    b.style.background=p.stops.length===1?p.stops[0]:'linear-gradient('+p.stops.join(',')+')';b.style.color=p.ink;b.textContent='Aa';
    b.title=(p.stops.length===1?'Solid':p.stops.length+'-colour gradient')+' · ink '+p.ink+' · contrast '+p.c.toFixed(1)+':1';
    b.onclick=()=>applyPreset(p);el.appendChild(b)})}
{const st=document.createElement('style');st.textContent='.presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 4px}.preset{height:52px;border-radius:8px;border:2px solid transparent;cursor:pointer;font:800 24px/1 "alternate-gothic-atf","Arial Narrow",sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}.preset:hover,.preset:focus-visible{border-color:#fff;outline:none}';document.head.appendChild(st)}
$('randCol').addEventListener('click',showPresets);
showPresets();

// ---------- rule: no blue photo on a blue background ----------
// If any background colour is the palette blue, the black / blue map (and Show Card's duotone,
// which takes its colours from the background) falls back to B&W. The chosen setting is kept,
// so it comes back as soon as the blue is gone.
const BLUE='#646ffc';
const usesBlue=()=>[S.bg,(S.bgMode==='2'||S.bgMode==='3')&&S.bg2,S.bgMode==='3'&&S.bg3].some(c=>c&&c.toLowerCase()===BLUE);
// duotone on a blue GRADIENT is allowed (the other colours show through); on solid blue it falls back to B&W
const duoBlocked=()=>usesBlue()&&(S.bgMode||'1')==='1';
function effectiveTone(){const t=S.tone||(S.bw?'bw':'color');return(t==='map'&&usesBlue())||(t==='duo'&&duoBlocked())?'bw':t}
function toneUI(){const blocked=usesBlue();
  document.querySelectorAll('#tone button').forEach(b=>{const x=(b.dataset.v==='map'&&blocked)||(b.dataset.v==='duo'&&duoBlocked());b.classList.toggle('blocked',x);b.title=x?'Not with a blue background':''});
  const t=S.tone||'color',n=$('toneNote');if(n)n.textContent=(t==='map'&&blocked)||(t==='duo'&&duoBlocked())?'Blue background, so the photo is shown in B&W. Your setting comes back when the blue goes.':''}
{const st=document.createElement('style');st.textContent='.seg button.blocked{opacity:.45;text-decoration:line-through}';document.head.appendChild(st)}
{let last=null;const base=render;
  render=function(x){const t=effectiveTone();if(t!==last){last=t;if(typeof srcData!=='undefined'&&srcData)processPhoto()}toneUI();return base(x)}}

// ---------- contrast (all tones) ----------
// -100..100. B&W, duotone and the map move their black and white points; colour scales around mid-grey.
function toneCurveDefault(tone){const c=(S.contrast||0)/100;
  if(tone==='map')return[0.12+0.12*c,0.8-0.12*c];
  return c>=0?[0.2*c,1-0.2*c]:[0.1*c,1-0.3*c]}
function colourContrast(){return 1+0.8*(S.contrast||0)/100}
function contrastUI(){const c=S.contrast||0;$('contrast').value=c;$('contrastV').textContent=(c>0?'+':'')+c}
$('contrast').addEventListener('input',e=>{S.contrast=+e.target.value;contrastUI();processPhoto();save()});
// ---------- grain is off while the scanner texture is on ----------
function grainUI(){const n=$('grainNote');if(n)n.textContent=S.scanOn&&!S.paper?'Set to 0 while the scanner texture is on.':''}
$('scanOn').addEventListener('change',()=>{if(S.scanOn){S.grain=0;$('grain').value=0;$('grainV').textContent=0;render();save()}});
{const base=render;render=function(x){contrastUI();grainUI();return base(x)}}

// ---------- duotone draw: darks = ink, lights = the page colour under the box ----------
// The photo is already grey (duotone is processed as B&W); each pixel is mixed ink -> page.
// Works under the canvas transform (What's On's blurred border scales the content).
function drawDuo(B,ox,oy,dw,dh){
  const T=ctx.getTransform(),cw=ctx.canvas.width,ch=ctx.canvas.height;
  let px=Math.round(T.a*B.x+T.e),py=Math.round(T.d*B.y+T.f),pw=Math.round(T.a*B.w),ph=Math.round(T.d*B.h);
  const x1=Math.max(0,px),y1=Math.max(0,py),x2=Math.min(cw,px+pw),y2=Math.min(ch,py+ph);if(x2<=x1||y2<=y1)return;
  const w=x2-x1,h=y2-y1,o=drawDuo.c||(drawDuo.c=document.createElement('canvas'));o.width=w;o.height=h;
  const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.setTransform(T.a,0,0,T.d,T.e-x1,T.f-y1);g.imageSmoothingQuality='high';g.drawImage(proc,ox,oy,dw,dh);
  let page;try{page=ctx.getImageData(x1,y1,w,h)}catch(e){ctx.save();ctx.globalCompositeOperation='multiply';ctx.drawImage(proc,ox,oy,dw,dh);ctx.restore();return}
  const P=page.data,G=g.getImageData(0,0,w,h).data,ink=hexRGB(S.ink);
  for(let i=0;i<P.length;i+=4){const t=G[i]/255;P[i]=ink[0]+(P[i]-ink[0])*t;P[i+1]=ink[1]+(P[i+1]-ink[1])*t;P[i+2]=ink[2]+(P[i+2]-ink[2])*t}
  ctx.putImageData(page,x1,y1);
}
// no colour pickers: a saved off-palette colour snaps to the nearest brand colour
(()=>{const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),d=(a,b)=>a.reduce((s,v,i)=>s+(v-b[i])**2,0);
  const snap=(k,pal)=>{const v=(S[k]||'').toUpperCase();if(!/^#[0-9A-F]{6}$/.test(v)||pal.includes(v))return;
    S[k]=pal.reduce((best,c)=>d(rgb(c),rgb(v))<d(rgb(best),rgb(v))?c:best,pal[0])};
  ['bg','bg2','bg3'].forEach(k=>snap(k,PAL_BG));snap('ink',PAL_INK);})();
