(()=>{
const $=i=>document.getElementById(i);

// Left column: scroll to its end, then stay in view.
{const side=$('side'),fit=()=>side.style.setProperty('--stick',Math.min(60,innerHeight-side.offsetHeight-24)+'px');
new ResizeObserver(fit).observe(side);addEventListener('resize',fit);fit()}

// Push-ups: ten motion maps from the project, faded into each other in a loop.
{const cv=$('motion'),ctx=cv.getContext('2d'),btn=$('mplay'),img=new Image,N=10,S=384,HOLD=230;
let on=!matchMedia('(prefers-reduced-motion:reduce)').matches,seen=false,clock=0,then=0,raf=0;
const put=(k,a)=>{ctx.globalAlpha=a;ctx.drawImage(img,k%N*S+2,2,S-4,S-4,0,0,cv.width,cv.height)};
const draw=()=>{const k=clock/HOLD|0,f=clock/HOLD-k;put(k,1);put(k+1,Math.max(0,f*2-1))};
const step=t=>{raf=0;clock=(clock+Math.min(t-then,60))%(N*HOLD);then=t;draw();run()};
const run=()=>{if(on&&seen&&!raf&&!document.hidden)raf=requestAnimationFrame(step)};
const name=()=>btn.textContent=on?'Pause':'Play';
btn.addEventListener('click',()=>{on=!on;name();run()});
document.addEventListener('visibilitychange',run);
img.onload=()=>{clock=HOLD;draw();new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(cv)};
img.src='assets/push-up-motion.jpg';name()}

// Voice Racer: type the sentence from the project's own sample text.
{const line=$('line'),box=$('type'),out=$('speed'),text=line.textContent;let start=0;
const show=()=>{const v=box.value;line.replaceChildren(...[...text].map((c,i)=>{const e=document.createElement(i<v.length&&v[i]===c?'span':'i');e.textContent=c;if(i<v.length&&v[i]!==c)e.className='bad';if(i===v.length)e.className='at';return e}))};
box.maxLength=text.length;
box.addEventListener('focus',()=>{if(box.value.length===text.length)box.value='';show()});
box.addEventListener('blur',()=>{if(!box.value)line.textContent=text});
box.addEventListener('input',()=>{
  if(box.value.length===1)start=performance.now();
  show();
  if(box.value.length<text.length)return;
  const mins=(performance.now()-start)/6e4,right=[...text].filter((c,i)=>box.value[i]===c).length;
  out.textContent=`${Math.round(text.split(' ').length/mins)} words a minute, ${Math.round(right/text.length*100)}% right.`;
  box.blur();
})}
})();
