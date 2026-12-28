// Ising model on a hexagonal lattice: six neighbours each, Metropolis updates, wrapping edges.
// The pattern breaks up above a temperature of about 3.64. The cursor acts as a small magnet.
(()=>{
const cv=document.getElementById('ising'),ctx=cv.getContext('2d'),temp=document.getElementById('temp'),tv=document.getElementById('tv'),play=document.getElementById('play');
const slow=matchMedia('(prefers-reduced-motion:reduce)').matches,STEP=slow?420:130;
const PAPER=[242,237,227],CLAY=[176,82,52],LEVELS=16;
const inks=Array.from({length:LEVELS+1},(_,k)=>`rgb(${PAPER.map((p,i)=>Math.round(p+(CLAY[i]-p)*k/LEVELS))})`);
let cols=0,rows=0,n=0,cell,spin,shade,drawn,T=+temp.value,on=true,seen=true,last=0,raf=0,cur=null;

function sweep(){
  const p=[0,2,4,6].map(k=>Math.exp(-2*k/T));
  for(let k=0;k<n;k++){
    const i=Math.random()*n|0,r=i/cols|0,c=i-r*cols,o=r&1,up=(r?r-1:rows-1)*cols,dn=(r<rows-1?r+1:0)*cols;
    const L=c?c-1:cols-1,R=c<cols-1?c+1:0,a=o?c:L,b=o?R:c,s=spin[i];
    let e=s*(spin[r*cols+L]+spin[r*cols+R]+spin[up+a]+spin[up+b]+spin[dn+a]+spin[dn+b]);
    if(cur){const x=c+o/2-cur.x,y=(r-cur.y)*.866,q=x*x+y*y;if(q<144){e+=s*3*(1-q/144);if(e<=0||Math.random()<Math.exp(-2*e/T))spin[i]=-s;continue}}
    if(e<=0||Math.random()<p[e>>1])spin[i]=-s;
  }
}
function paint(all){
  const w=cell,h=cell*.866;
  for(let i=0;i<n;i++){
    const goal=spin[i]>0?LEVELS:0;
    shade[i]+=(goal-shade[i])*(all?1:.3);
    const k=Math.round(shade[i]);
    if(k===drawn[i]&&!all)continue;
    drawn[i]=k;
    const r=i/cols|0,c=i-r*cols,x=(c+(r&1)/2-.5)*w,y=(r-.15)*h;
    ctx.fillStyle=inks[k];
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(x+w)-Math.round(x),Math.round(y+h)-Math.round(y));
  }
}
function size(){
  const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(b.width*d),H=Math.round(b.height*d);
  if(!W||cv.width===W&&cv.height===H)return;
  cv.width=W;cv.height=H;cell=3*d;
  const c=Math.ceil(W/cell)+2,r=2*Math.ceil((H/(cell*.866)+2)/2);
  if(c!==cols||r!==rows){
    cols=c;rows=r;n=c*r;spin=new Int8Array(n);shade=new Float32Array(n);drawn=new Int8Array(n);
    for(let i=0;i<n;i++)spin[i]=Math.random()<.5?1:-1;
    for(let k=0;k<70;k++)sweep();
  }
  paint(true);
}
function frame(t){
  raf=0;
  if(t-last>STEP){last=t;sweep()}
  paint();
  run();
}
const run=()=>{if(on&&seen&&!raf&&!document.hidden)raf=requestAnimationFrame(frame)};
const at=e=>{const b=cv.getBoundingClientRect(),k=cv.width/b.width/cell;cur={x:(e.clientX-b.left)*k,y:(e.clientY-b.top)*k/.866}};
cv.addEventListener('pointermove',at);
cv.addEventListener('pointerdown',at);
for(const x of['pointerleave','pointercancel'])cv.addEventListener(x,()=>cur=null);
temp.addEventListener('input',()=>{T=+temp.value;tv.textContent=T.toFixed(2)});
play.addEventListener('click',()=>{on=!on;play.textContent=on?'Pause':'Play';run()});
document.addEventListener('visibilitychange',run);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(cv);
new ResizeObserver(size).observe(cv);
size();run();
})();
