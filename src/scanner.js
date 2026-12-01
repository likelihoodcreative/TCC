// ---------- scanner texture ----------
// A photocopy scan (assets/images/scanner.jpg, inlined at build) screened over the whole poster.
// Exclusive with the paper texture: turning one on greys out the other.
const SCAN=new Image();SCAN.onload=()=>render();SCAN.src='data:image/jpeg;base64,__SCAN__';
function scanDraw(){
  if(!(S.scanOn&&!S.paper&&S.scan>0&&SCAN.complete&&SCAN.naturalWidth))return;
  // 0-50 fades the scan in; 50-100 adds a second pass for a heavier copy
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=Math.min(1,S.scan/50);ctx.drawImage(SCAN,0,0,W,H);
  if(S.scan>50){ctx.globalAlpha=(S.scan-50)/50;ctx.drawImage(SCAN,0,0,W,H)}
  ctx.restore();
}
function scanUI(){
  $('scanOn').checked=S.scanOn;$('scan').value=S.scan;$('scanV').textContent=S.scan;$('scan').disabled=!S.scanOn;
  $('scanFs').disabled=S.paper;$('paperFs').disabled=S.scanOn;
}
$('scanOn').addEventListener('change',e=>{S.scanOn=e.target.checked;if(S.scanOn)S.paper=false;if(typeof paperUI==='function')paperUI();scanUI();render();save()});
$('scan').addEventListener('input',e=>{S.scan=+e.target.value;scanUI();render();save()});
