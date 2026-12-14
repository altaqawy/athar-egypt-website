/* Athar cinematic scroll — measured pin geometry, scoped touch input. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const gates=[['.halde-reveal','.halde-viewport'],['[data-motif-track]','[data-motif-stage]']].map(([a,b])=>({track:document.querySelector(a),stage:document.querySelector(b)})).filter(g=>g.track&&g.stage);
 if(!gates.length)return;
 let touch=null;
 const blocked=t=>t instanceof Element&&!!t.closest('input,textarea,select,[contenteditable=true],[data-native-scroll],.drawer,.mobile-nav,.product-dialog');
 const enabled=e=>!reduced.matches&&!document.body.classList.contains('overlay-open')&&!document.body.classList.contains('athar-intro-active')&&!blocked(e.target);
 function range(g){
  const rect=g.track.getBoundingClientRect(),pin=parseFloat(getComputedStyle(g.stage).top)||0;
  const start=rect.top+scrollY-pin;
  return {start,end:start+Math.max(0,rect.height-g.stage.getBoundingClientRect().height)};
 }
 function nearest(y,target){
  const all=gates.map(range);
  return target>y?all.filter(g=>y<g.end-.5&&target>g.start).sort((a,b)=>a.start-b.start)[0]:all.filter(g=>y>g.start+.5&&target<g.end).sort((a,b)=>b.end-a.end)[0];
 }
 function instant(y){
  const root=document.documentElement,old=root.style.scrollBehavior;
  root.style.scrollBehavior='auto';
  try{window.scrollTo({top:Math.max(0,y),behavior:'instant'})}catch{window.scrollTo(0,Math.max(0,y))}
  root.style.scrollBehavior=old;
 }
 function advance(delta,limit,manual=false){
  if(!Number.isFinite(delta)||!delta)return false;
  const y=scrollY,gate=nearest(y,y+delta);
  if(!gate&&!manual)return false;
  let next=y+Math.sign(delta)*Math.min(Math.abs(delta),limit);
  if(gate){
   if(delta>0)next=y<gate.start?Math.min(next,gate.start):Math.min(next,gate.end);
   else next=y>gate.end?Math.max(next,gate.end):Math.max(next,gate.start);
  }
  instant(next);return true;
 }
 window.addEventListener('wheel',e=>{
  if(!e.cancelable||!enabled(e)||e.ctrlKey||e.metaKey||e.altKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  if(advance(d,Math.max(80,innerHeight*.17)))e.preventDefault();
 },{passive:false,capture:true});
 window.addEventListener('touchstart',e=>{
  touch=null;
  if(!enabled(e)||e.touches.length!==1||!(e.target instanceof Element)||!gates.some(g=>g.stage.contains(e.target)))return;
  const t=e.touches[0];touch={x:t.clientX,y:t.clientY,last:t.clientY,mode:null};
 },{passive:true,capture:true});
 window.addEventListener('touchmove',e=>{
  if(!touch||!enabled(e)||e.touches.length!==1||!e.cancelable){touch=null;return}
  const t=e.touches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;
  if(!touch.mode){if(Math.max(Math.abs(dx),Math.abs(dy))<5)return;touch.mode=Math.abs(dy)>Math.abs(dx)?'vertical':'horizontal'}
  if(touch.mode!=='vertical')return;
  const delta=touch.last-t.clientY;touch.last=t.clientY;
  e.preventDefault();advance(delta,Math.max(80,innerHeight*.20),true);
 },{passive:false,capture:true});
 ['touchend','touchcancel','blur'].forEach(n=>window.addEventListener(n,()=>{touch=null},{passive:true}));
 window.addEventListener('keydown',e=>{
  if(!e.cancelable||!enabled(e)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key===' '&&e.target instanceof Element&&e.target.closest('button,a,[role=button]'))return;
  const page=innerHeight*.65;
  const d=e.key==='ArrowDown'?100:e.key==='ArrowUp'?-100:e.key==='PageDown'?page:e.key==='PageUp'?-page:e.key===' '?(e.shiftKey?-page:page):0;
  if(advance(d,Math.max(100,innerHeight*.25)))e.preventDefault();
 },true);
 reduced.addEventListener?.('change',()=>{touch=null});
})();
