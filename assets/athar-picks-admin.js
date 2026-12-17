import {edition,limits} from './athar-picks.js';

const list = $('#picksOrder'), add = $('#picksAdd'), total = $('#picksCount');
const saved = $('#picksSaved'), auto = $('#homeGlideAuto');
const sliders = Object.keys(limits).map(k=>document.getElementById(k));
let selection, drag;
function update(scale){
  scale.previousElementSibling.value = scale.value+'%';
  scale.setAttribute('aria-valuetext',scale.value+'%');
}
function render() {
  selection=edition(catalog.products,catalog.settings);
  const {ids,visible,candidates}=selection;
  total.replaceChildren(...Array.from({length:visible.size},(_,i)=>new Option(i+1,i+1)));
  if(!ids.length) total.prepend(new Option('0',0));
  total.value=ids.length;
  total.disabled=!visible.size;
  auto.checked=selection.homeGlideAuto;
  $('#picksEmpty').hidden=ids.length>0;
  const remaining=candidates.filter(id=>!ids.includes(id));
  add.replaceChildren(new Option(remaining.length?'اختاري من المنتجات الظاهرة':'لا توجد قطع أخرى متاحة',''),
      ...remaining.map(id=>new Option(visible.get(id).name,id)));
  add.disabled=!remaining.length;
  list.replaceChildren(...ids.map((id,i)=>{
    const p=visible.get(id);
    const row=document.createElement('li');
    row.innerHTML='<button type="button" class="picks-grip" title="اسحبي لتغيير الترتيب" aria-label="تغيير ترتيب القطعة بالسحب أو بالسهمين">'+
      '<svg width="18" height="26" fill="currentColor" aria-hidden="true" viewBox="0 0 16 24">'+
      '<circle cx="5" cy="5" r="1.6"/><circle cx="11" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="11" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="11" cy="19" r="1.6"/></svg></button>'+
      '<img alt="" draggable="false"><span><small></small></span><div><button type="button" data-change="-1">↑</button>'+
      '<button type="button" data-change="1">↓</button><button type="button" data-change="0">×</button></div>';
    row.querySelector('img').src=p.image;
    row.querySelector('span').append(p.name);
    row.querySelector('small').textContent=i===0?'١ · تظهر أولًا':(i+1).toLocaleString('ar-EG');
    const actions=row.querySelectorAll('[data-change]');
    actions[0].disabled=i===0;
    actions[1].disabled=i===ids.length-1;
    actions[2].disabled=ids.length<2;
    actions.forEach((button,n)=>{
      const label=['تقديم ','تأخير ','إزالة من المختارات '][n]+p.name;
      button.title=label;button.setAttribute('aria-label',label);
    });
    return row;
  }));
  for (const input of sliders) {
    [input.min,input.max]=limits[input.id];
    input.value=selection[input.id];update(input);
  }
}
function commit(patch, rebuild=true){
  const before=catalog.settings;
  catalog.settings={...before,...patch};
  if(!save()){
    catalog.settings=before;
    render();
    saved.textContent='لم يُحفظ التعديل الأخير';
    return;
  }
  if(rebuild)render();
  renderDraftStatus();
  saved.textContent='تم حفظ التعديلات في المسودة المحلية';
}
function setOrder(ids){
  if(ids.length)commit({homeFeaturedIds:ids,homeFeaturedCount:ids.length});
}
total.onchange=()=>{
  const n=Number(total.value);
  setOrder([...new Set([...selection.ids,...selection.candidates])].slice(0,n));
};
add.onchange=()=>{
  if(add.value && selection.visible.has(add.value)) setOrder([...selection.ids,add.value]);
};
auto.onchange=()=>commit({homeGlideAuto:auto.checked},false);
for(const scale of sliders){
  scale.oninput=()=>update(scale);
  scale.onchange=()=>commit({[scale.id]:Number(scale.value)},false);
}
function move(from,to) {
  const ids=selection.ids.slice();
  if(to===from || to<0 || to>=ids.length)return;
  ids.splice(to,0,ids.splice(from,1)[0]);
  setOrder(ids);
  list.children[to]?.querySelector('.picks-grip').focus({preventScroll:true});
}
const indexOf=row=>Array.from(list.children).indexOf(row);
list.addEventListener('click',e=>{
  const button=e.target.closest('[data-change]');
  if(!button)return;
  const i=indexOf(button.closest('li')), step=Number(button.dataset.change);
  if(step)move(i,i+step);
  else setOrder(selection.ids.filter((id,k)=>i!==k));
});
list.addEventListener('keydown',e=>{
  if(!e.target.closest('.picks-grip')||!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const i=indexOf(e.target.closest('li'));
  move(i,i+(e.key==='ArrowDown'?1:-1));
});

// Capture on the grip only. A finger can still scroll the page on every row.
list.addEventListener('pointerdown',e=>{
  const handle=e.target.closest('.picks-grip');
  if(!handle || !e.isPrimary || e.button!==0 || drag)return;
  const row=handle.closest('li'), start=indexOf(row);
  drag={row,start,to:start,y:e.clientY,offset:e.clientY-row.getBoundingClientRect().top,id:e.pointerId};
  handle.setPointerCapture(e.pointerId);
  row.classList.add('picks-lifted');
});
function markTarget(){
  const {row,y,offset,start}=drag;
  row.style.transform='none';
  const top=row.getBoundingClientRect().top;
  let to=start;
  for(const [i,li] of Array.from(list.children).entries()){
    li.classList.remove('picks-target','picks-after');
    if(li===row)continue;
    const r=li.getBoundingClientRect(), mid=r.top+r.height*.5;
    if(i<start && y<mid)to=Math.min(i,to);
    if(i>start && y>mid)to=Math.max(i,to);
  }
  drag.to=to;
  if(start!==to) list.children[to].classList.add(to>start?'picks-after':'picks-target');
  row.style.transform='translateY('+(y-top-offset)+'px)';
}
function trackEdge(){
  if(!drag)return;
  const top=innerWidth<=720?$('#sidebar').getBoundingClientRect().bottom:0;
  const delta=drag.y<top+40?-10:drag.y>innerHeight-40?10:0;
  if(delta){
    window.scrollBy({top:delta,behavior:'instant'});
    markTarget();
    drag.frame=requestAnimationFrame(trackEdge);
  }else drag.frame=0;
}
list.addEventListener('pointermove',e=>{
  if(!drag || drag.id!==e.pointerId)return;
  drag.y=e.clientY;
  markTarget();
  if(!drag.frame)trackEdge();
});
function endDrag(e){
  if(!drag || drag.id!==e.pointerId)return;
  const {start,to,frame,row}=drag;
  cancelAnimationFrame(frame);
  drag=null;
  row.style.transform='';
  for(const li of list.children)li.classList.remove('picks-lifted','picks-target','picks-after');
  if(e.type==='pointerup')move(start,to);
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])list.addEventListener(type,endDrag);
document.addEventListener('athar:catalog-sync',render);
render();
if(location.hash==='#featured')activate('featured');
