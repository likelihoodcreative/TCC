// ---------- scanner texture ----------
// Photocopy scans (assets/images/scans/scan-1..5.jpg, inlined at build) screened over the whole poster.
// "New scan" picks another scan and a random flip, so the same five give twenty looks.
// Exclusive with the paper texture: turning one on greys out the other.
const SCANS=['__SCAN1__','__SCAN2__','__SCAN3__','__SCAN4__','__SCAN5__'].map(b=>{const i=new Image();i.onload=()=>render();i.src='data:image/jpeg;base64,'+b;return i});
function scanDraw(){
  if(!(S.scanOn&&!S.paper&&S.scan>0))return;
  const img=SCANS[(S.scanIdx||0)%SCANS.length];if(!(img.complete&&img.naturalWidth))return;
  const f=S.scanFlip||0,fx=f&1?-1:1,fy=f&2?-1:1;
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.translate(W/2,H/2);ctx.scale(fx,fy);ctx.translate(-W/2,-H/2);
  // 0-50 fades the scan in; 50-100 adds a second pass for a heavier copy
  ctx.globalAlpha=Math.min(1,S.scan/50);ctx.drawImage(img,0,0,W,H);
  if(S.scan>50){ctx.globalAlpha=(S.scan-50)/50;ctx.drawImage(img,0,0,W,H)}
  ctx.restore();
}
function newScan(){
  let i;do{i=Math.floor(Math.random()*SCANS.length)}while(SCANS.length>1&&i===S.scanIdx);
  S.scanIdx=i;S.scanFlip=Math.floor(Math.random()*4);
}
function scanUI(){
  $('scanOn').checked=S.scanOn;$('scan').value=S.scan;$('scanV').textContent=S.scan;$('scan').disabled=!S.scanOn;$('scanNew').disabled=!S.scanOn;
  $('scanNo').textContent=S.scanOn?'Scan '+((S.scanIdx||0)+1)+' of '+SCANS.length:'';
  $('scanFs').disabled=S.paper;$('paperFs').disabled=S.scanOn;
}
if(S.scanOn&&S.scanIdx==null)newScan(); // first visit: scanner is on by default, start on a random scan
$('scanOn').addEventListener('change',e=>{S.scanOn=e.target.checked;if(S.scanOn){S.paper=false;if(S.scanIdx==null)newScan()}if(typeof paperUI==='function')paperUI();scanUI();render();save()});
$('scan').addEventListener('input',e=>{S.scan=+e.target.value;scanUI();render();save()});
$('scanNew').addEventListener('click',()=>{newScan();scanUI();render();save()});
