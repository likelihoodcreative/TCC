// ---------- logo THE ----------
// Typing "THE Corner" (THE in capitals, the next word with small letters) sets THE like the logo:
// a small THE (58% of the cap height, top-aligned) over a solid bar on the baseline, then the next word.
// markThe() swaps that THE for one private-use character before the text is upper-cased; the canvas
// patches below measure and draw that character as the THE block, so every tool's fitting and
// alignment code works on it unchanged.
const THE_MARK='',THE_K=0.583,THE_BAR=0.369,THE_GAP=0.06; // measured off the logo artwork
function markThe(s){return String(s||'').replace(/\bTHE\s+(?=\S*[a-z])/g,THE_MARK)}
(()=>{
  const P=CanvasRenderingContext2D.prototype,oM=P.measureText,oF=P.fillText;
  const px=f=>{const m=/(\d*\.?\d+)px/.exec(f);return m?+m[1]:10};
  const setPx=(f,v)=>f.replace(/(\d*\.?\d+)px/,v.toFixed(2)+'px');
  // pieces of a marked string with their x positions (alignment left), plus the metrics
  function lay(ctx,t){
    const f=ctx.font,al=ctx.textAlign;ctx.textAlign='left'; // ink boxes are measured from a left-aligned origin
    const C=oM.call(ctx,'H').actualBoundingBoxAscent,parts=[];
    let x=0,L=Infinity,R=-Infinity,asc=0,desc=0;
    t.split(/()/).forEach(seg=>{
      if(!seg)return;
      if(seg===THE_MARK){
        ctx.font=setPx(f,px(f)*THE_K);const m=oM.call(ctx,'THE');ctx.font=f;
        const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
        parts.push({the:true,x,w,l:m.actualBoundingBoxLeft});L=Math.min(L,x);R=Math.max(R,x+w);asc=Math.max(asc,C);
        x+=w+THE_GAP*C;
      }else{
        const m=oM.call(ctx,seg);parts.push({t:seg,x});
        L=Math.min(L,x-m.actualBoundingBoxLeft);R=Math.max(R,x+m.actualBoundingBoxRight);
        asc=Math.max(asc,m.actualBoundingBoxAscent);desc=Math.max(desc,m.actualBoundingBoxDescent);x+=m.width;
      }
    });
    ctx.textAlign=al;
    return{parts,C,width:x,L,R,asc,desc};
  }
  P.measureText=function(t){
    t=String(t);if(!t.includes(THE_MARK))return oM.call(this,t);
    const o=lay(this,t),a=this.textAlign,sh=a==='center'?o.width/2:(a==='right'||a==='end')?o.width:0;
    return{width:o.width,actualBoundingBoxLeft:sh-o.L,actualBoundingBoxRight:o.R-sh,actualBoundingBoxAscent:o.asc,actualBoundingBoxDescent:o.desc,
      fontBoundingBoxAscent:o.asc,fontBoundingBoxDescent:o.desc};
  };
  P.fillText=function(t,x,y,...r){
    t=String(t);if(!t.includes(THE_MARK))return oF.call(this,t,x,y,...r);
    const o=lay(this,t),a=this.textAlign,f=this.font,C=o.C;
    const x0=x-(a==='center'?o.width/2:(a==='right'||a==='end')?o.width:0);
    this.save();this.textAlign='left';
    o.parts.forEach(p=>{
      if(!p.the)return oF.call(this,p.t,x0+p.x,y);
      this.font=setPx(f,px(f)*THE_K);oF.call(this,'THE',x0+p.x+p.l,y-C+C*THE_K);this.font=f; // top-aligned
      this.fillRect(x0+p.x,y-C*THE_BAR,p.w,C*THE_BAR); // bar on the baseline
    });
    this.restore();
  };
})();
