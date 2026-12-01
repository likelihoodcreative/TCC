// ---------- presets ----------
// Saved designs for this tool. Choosing one loads its text, colours, photo filter and photo
// (photos from assets/images/presets/, so they load from the site or the repo folder).
const TOOL_PRESETS=__LIST__;
const presetSlug=n=>n.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let presetPending=false;
{const base=loadDefaultPhoto;loadDefaultPhoto=function(){if(!presetPending)base()}} // a preset's photo wins over the default
function loadPreset(p){
  S=Object.assign({},DEFAULTS,{scanOn:S.scanOn,scan:S.scan,scanIdx:S.scanIdx,scanFlip:S.scanFlip,paper:S.paper,paperLvl:S.paperLvl,paperSeed:S.paperSeed},p.fields);
  S.tone=p.tone;
  presetPending=true;
  const after=()=>{presetPending=false;pan.y=p.dy||0;render()};
  if(p.photo){const i=new Image();i.onload=()=>{setPhoto(i);after()};i.onerror=()=>{presetPending=false;render()};i.src='assets/images/presets/'+p.photo+'.jpg'}
  else{const i=new Image();i.onload=()=>{setPhoto(i);after()};i.src=DEFAULT_PHOTO}
  applyPreset({stops:p.stops,ink:p.ink});
}
{const sel=$('presetSel');if(!TOOL_PRESETS.length)sel.closest('fieldset').hidden=true;
  sel.innerHTML='<option value="">Choose a preset…</option>'+TOOL_PRESETS.map((p,i)=>'<option value="'+i+'">'+p.name.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</option>').join('');
  sel.addEventListener('change',()=>{if(sel.value!=='')loadPreset(TOOL_PRESETS[+sel.value])});
  const fromHash=()=>{const h=decodeURIComponent(location.hash.slice(1)).toLowerCase();
    const m=h&&TOOL_PRESETS.find(p=>presetSlug(p.name)===h);
    if(m){presetPending=true;setTimeout(()=>{sel.value=String(TOOL_PRESETS.indexOf(m));loadPreset(m)},0)}};
  fromHash();addEventListener('hashchange',fromHash);}
