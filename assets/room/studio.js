import {profile} from '../athar-profiles.js';

const $ = id => document.getElementById(id);
const root = document.querySelector('.studio');
const header = document.querySelector('.heading');
const personal = $('personal');
const viewport = $('view');
const layers = document.querySelector('.room-layers');
const surface = $('photoSurface');
const placed = $('placed');
const photo = $('myPhoto');
const choices = $('choices');
const chooser = $('chooser');
const upload = $('upload');
const time = $('time');
const presets = [...document.querySelectorAll('[data-time]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const params = new URLSearchParams(location.search);
const preview = params.get('preview') === '1';
const inquiryKey = 'athar.inquiry.v1';
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
const variables = (el,dict) => {
  for(const [key,value] of Object.entries(dict)) el.style.setProperty('--'+key,value);
};
const node = (tag,cls) => Object.assign(document.createElement(tag),{className:cls});
const current = {items:[], shown:[], item:null, personal:false, x:.5,y:.4, size:38};
let noticeTimer, lightFrame, imageURL, loadToken=0;

function notify(message) {
  $('notice').textContent=message;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('notice').textContent='',2800);
}

// Use the same outline and unmodified photograph for every instance of a piece.
function artwork(item) {
  const art=node('span','art');
  const cut=node('span','cut');
  const img=new Image();
  const shape=item.shape;
  img.alt='';
  img.draggable=false;
  img.decoding='auto';
  if(shape) {
    Object.assign(img.style,shape.crop);
    cut.style.clipPath=shape.clip;
    art.style.aspectRatio=String(shape.ratio);
  } else {
    Object.assign(img.style,{inset:0,width:'100%',height:'100%',objectFit:'contain'});
    art.style.aspectRatio='1';
  }
  img.src=item.image;
  cut.append(img);
  art.append(cut);
  return art;
}

function setSize(el,w) {
  variables(el,{
    size:w+'px',offset:Math.max(1,w*.014)+'px',drop:Math.max(2,w*.023)+'px',
    blur:Math.max(2,w*.019)+'px'
  });
}

function showCollection(primary) {
  // Keep one main piece and at most two accents on the staged wall.
  current.shown=[...new Set([primary,...['star-flower','round-rosette'].map(
    id=>current.items.find(item=>item.id===id)),...current.items].filter(Boolean))].slice(0,3);
  $('spots').replaceChildren(...current.shown.map(item=>{
    const spot=node('button','piece enter');
    spot.type='button';
    spot.dataset.piece=item.id;
    spot.setAttribute('aria-label',item.name);
    const pin=node('span','pin');
    pin.setAttribute('aria-hidden','true');
    pin.append(document.createElement('i'));
    spot.append(artwork(item),pin);
    spot.addEventListener('click',()=>select(item));
    return spot;
  }));
}

function select(item) {
  current.item=item;
  if(!current.shown.includes(item)) showCollection(item);
  for(const button of document.querySelectorAll('[data-piece]')) {
    button.setAttribute('aria-pressed',String(button.dataset.piece===item.id));
  }
  $('name').textContent=item.name;
  $('description').textContent=item.desc||item.sub||'';
  $('thumb').replaceChildren(artwork(item));
  placed.replaceChildren(artwork(item));
  placed.setAttribute('aria-label',item.name+'، حرّك القطعة بمفاتيح الأسهم');
  refreshInquiry();
  layout();
}

function layout() {
  const w=viewport.clientWidth, h=viewport.clientHeight;
  if(!w||!h) return;
  if(current.personal) {
    if(!photo.naturalWidth||!photo.naturalHeight)return;
    const k=Math.min(w/photo.naturalWidth,h/photo.naturalHeight);
    const width=photo.naturalWidth*k, height=photo.naturalHeight*k;
    Object.assign(surface.style,{width:width+'px',height:height+'px',left:(w-width)/2+'px',top:(h-height)/2+'px'});
    place();
    return;
  }
  // All three exposures share a tripod. Anchor the artwork to the usable wall
  // between the header and the sofa, including on a cropped portrait screen.
  const iw=Math.max(w,h*1.5), ih=iw/1.5;
  const xCrop=Math.min(iw-w,Math.max(0,(iw-w)/2+Math.min(iw*.13,(iw-w)*.31)));
  const yCrop=(ih-h)*.44;
  Object.assign(layers.style,{width:iw+'px',height:ih+'px',left:-xCrop+'px',top:-yCrop+'px'});
  const start=Math.max(0,header.offsetHeight-3);
  const end=Math.min(ih*.563-yCrop,h-$('lighting').offsetHeight-13);
  const wall=Math.max(56,end-start);
  const middle=clamp(iw*.503-xCrop,w*.45,w*.51);
  const mainSize=Math.min(wall*.82,w*.41,iw*.235);
  const smallSize=mainSize*.58;
  const gap=Math.min(mainSize*.99,w*.326);
  const cy=start+wall*.50;
  const positions=[
    [middle,cy,mainSize],
    [middle-gap,cy+mainSize*.15,smallSize*.87],
    [middle+gap,cy-mainSize*.135,smallSize]
  ];
  [...$('spots').children].forEach((spot,i)=>{
    const [x,y,width]=positions[i];
    spot.style.left=x+'px';
    spot.style.top=y+'px';
    setSize(spot,width);
  });
}
new ResizeObserver(layout).observe(viewport);
document.fonts.ready.then(layout);

// Blend the staged room exposures. For a visitor photo use a local lighting
// approximation only, keeping the original file intact and off the network.
function setLight(value) {
  const progress=value/50;
  const dusk=Math.min(1,progress), night=Math.max(0,progress-1);
  const amber=dusk-night;
  variables(root,{
    dusk,night,brightness:1-.145*amber-.35*night,warmth:.25*amber+.12*night,
    exposure:1-.13*amber-.46*night,color:1+.24*amber-.18*night,
    amber:.25*amber,cool:.48*night,lamp:.43*night
  });
  time.value=String(Math.round(value));
  const active=presets[Math.round(progress)];
  for(const b of presets)b.setAttribute('aria-pressed',String(b===active));
  time.setAttribute('aria-valuetext',active.textContent.trim());
}
time.addEventListener('input',()=>{
  cancelAnimationFrame(lightFrame);
  setLight(time.valueAsNumber);
});
time.addEventListener('pointerdown',()=>cancelAnimationFrame(lightFrame));
for(const button of presets) button.addEventListener('click',()=>{
  cancelAnimationFrame(lightFrame);
  const from=time.valueAsNumber, to=Number(button.dataset.time);
  if(reduced.matches||from===to) return setLight(to);
  const start=performance.now();
  function tick(now) {
    const t=clamp((now-start)/620,0,1);
    setLight(from+(to-from)*t*t*(3-2*t));
    if(t<1) lightFrame=requestAnimationFrame(tick);
  }
  lightFrame=requestAnimationFrame(tick);
});

// Positions are normalized to the actual photo, never the letterboxed viewport.
function place() {
  const w=surface.clientWidth,h=surface.clientHeight;
  if(!w||!h||!current.item) return;
  const ratio=current.item.shape?.ratio||1;
  const width=Math.min(w,h*ratio)*current.size/100;
  const halfX=width/(2*w),halfY=width/(2*ratio*h);
  current.x=clamp(current.x,halfX,1-halfX);
  current.y=clamp(current.y,halfY,1-halfY);
  placed.style.left=current.x*100+'%';
  placed.style.top=current.y*100+'%';
  setSize(placed,width);
  $('size').value=Math.round(current.size);
}
function resizePiece(n) {
  current.size=clamp(n,8,96);
  place();
}
function resetPiece() {
  Object.assign(current,{x:.5,y:.4,size:38});
  place();
}
$('size').addEventListener('input',e=>resizePiece(e.target.valueAsNumber));
$('smaller').onclick=()=>resizePiece(current.size-5);
$('larger').onclick=()=>resizePiece(current.size+5);
$('resetSize').onclick=resetPiece;
placed.addEventListener('keydown',e=>{
  const step=e.shiftKey ? .05 : .012;
  const delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(delta) {
    e.preventDefault();
    current.x+=delta[0];current.y+=delta[1];place();
  }
  if(e.key==='+'||e.key==='=')resizePiece(current.size+5);
  if(e.key==='-')resizePiece(current.size-5);
});

const pointers=new Map();
let gesture;
function pointerState() {
  const [a,b=a]=pointers.values();
  return {cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};
}
function beginGesture() {
  gesture=pointers.size?{...pointerState(),x:current.x,y:current.y,size:current.size}:null;
}
surface.addEventListener('pointerdown',event=>{
  if(event.button!==0||pointers.size>=2)return;
  surface.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  beginGesture();
});
surface.addEventListener('pointermove',event=>{
  if(!pointers.has(event.pointerId))return;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  const {cx,cy,distance}=pointerState();
  const dx=cx-gesture.cx,dy=cy-gesture.cy;
  if(pointers.size===1&&!gesture.moved&&Math.hypot(dx,dy)<3)return;
  gesture.moved=true;
  current.x=gesture.x+dx/surface.clientWidth;
  current.y=gesture.y+dy/surface.clientHeight;
  if(pointers.size===2&&gesture.distance>0) resizePiece(gesture.size*distance/gesture.distance);
  else place();
});
function endGesture(e) {
  if(!pointers.has(e.pointerId))return;
  if(e.type==='pointerup'&&!gesture.moved&&!gesture.pinched&&pointers.size===1) {
    const r=surface.getBoundingClientRect();
    if(!placed.contains(document.elementFromPoint(e.clientX,e.clientY))) {
      current.x=(e.clientX-r.left)/r.width;
      current.y=(e.clientY-r.top)/r.height;
      place();
    }
  }
  pointers.delete(e.pointerId);
  beginGesture();
  if(gesture) gesture.pinched=true;
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,endGesture);

function useTool(light) {
  $('sizeTool').setAttribute('aria-pressed',String(!light));
  $('lightTool').setAttribute('aria-pressed',String(light));
  $('sizeControls').hidden=light;
  $('lighting').hidden=!light;
}
$('sizeTool').onclick=()=>useTool(false);
$('lightTool').onclick=()=>useTool(true);

function setPersonal(isPersonal) {
  current.personal=isPersonal;
  root.classList.toggle('personal',isPersonal);
  personal.hidden=!isPersonal;
  $('example').hidden=isPersonal;
  document.querySelector('.tool-tabs').hidden=!isPersonal;
  $('guide').textContent=isPersonal?'اسحب القطعة وغيّر حجمها التقريبي':'اضغط على قطعة لاكتشافها';
  $('try').querySelector('span').textContent=isPersonal?'تغيير الصورة':'جرّبها في بيتك';
  $('back').querySelector('span').textContent=isPersonal?'غرفة أثر':'رجوع';
  useTool(!isPersonal);
  pointers.clear();
  if(isPersonal)resetPiece();
  else discardPhoto();
  layout();
}
function discardPhoto() {
  loadToken++;
  photo.removeAttribute('src');
  if(imageURL)URL.revokeObjectURL(imageURL);
  imageURL=null;
}
function returnToRoom() {
  setPersonal(false);
  if(history.state?.atharPhoto)history.back();
}
window.addEventListener('popstate',()=>{
  if(current.personal&&!history.state?.atharPhoto)setPersonal(false);
  if(!current.personal&&history.state?.atharPhoto)history.replaceState(null,'',location.pathname+location.search);
});
$('back').onclick=e=>{
  if(current.personal){e.preventDefault();returnToRoom();return}
  if(document.referrer && history.length>1 && new URL(document.referrer).origin===location.origin) {
    e.preventDefault();
    history.back();
  }
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&current.personal)returnToRoom();
});
window.addEventListener('pagehide',e=>{if(!e.persisted)discardPhoto()});

function message(msg) {
  $('warning').hidden=!msg;
  $('warning').textContent=msg;
}
async function choosePhoto(event) {
  const field=event.target;
  const file=field.files[0];
  field.value='';
  if(!file)return;
  if(file.size>32*1024*1024||!file.size||file.type==='image/svg+xml'||
    (file.type&&!file.type.startsWith('image/'))) {
    message('اختر صورة واضحة بصيغة JPG أو PNG أو WebP حتى ٣٢ ميجابايت.');
    return;
  }
  const token=++loadToken;
  const src=URL.createObjectURL(file);
  const img=new Image();
  img.src=src;
  message('جارٍ تجهيز الصورة…');
  try {
    await img.decode();
    if(token!==loadToken||!upload.open)return;
    if(!img.naturalHeight||!img.naturalWidth)throw new Error('Invalid image');
    const first=!current.personal;
    if(imageURL)URL.revokeObjectURL(imageURL);
    imageURL=src;
    photo.src=src;
    upload.close();
    if(first)history.pushState({atharPhoto:true},'','#my-room');
    setPersonal(true);
    placed.focus({preventScroll:true});
  } catch {
    if(token===loadToken)message('تعذّرت قراءة الصورة. جرّب صورة أخرى بصيغة JPG أو PNG أو WebP.');
  } finally {
    if(imageURL!==src)URL.revokeObjectURL(src);
  }
}
photo.onload=layout;
$('pick').onclick=()=>$('file').click();
$('shoot').onclick=()=>$('cameraFile').click();
$('file').onchange=choosePhoto;
$('cameraFile').onchange=choosePhoto;
$('try').onclick=()=>{message('');upload.showModal()};
upload.addEventListener('close',()=>loadToken++);
$('change').onclick=()=>{
  chooser.showModal();
  chooser.querySelector('[aria-pressed=true]')?.focus();
};
for(const modal of [chooser,upload]){
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const bounds=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom))modal.close();
  });
}

function inquiry() {
  const saved=JSON.parse(sessionStorage.getItem(inquiryKey)||'{}');
  return Object.fromEntries(Object.entries(saved||{}).filter(([,qty])=>Number.isInteger(qty)&&qty>0&&qty<1000));
}
function refreshInquiry(){
  if(!current.item)return;
  let added=false;
  try {added=Object.hasOwn(inquiry(),current.item.id)}catch{}
  $('add').querySelector('span').textContent=added?'عرض الاستفسارات':'أضف للاستفسار';
}
window.addEventListener('pageshow',refreshInquiry);
$('add').onclick=()=>{
  const id=current.item.id;
  try {
    const cart=inquiry();
    if(Object.hasOwn(cart,id)){
      location.href='products.html'+(preview?'?preview=1':'')+'#inquiry';
      return;
    }
    sessionStorage.setItem(inquiryKey,JSON.stringify({...cart,[id]:1}));
    refreshInquiry();
    notify('أُضيفت القطعة إلى قائمة الاستفسار');
  }catch{notify('تعذّر حفظ الاستفسار على هذا الجهاز. جرّب فتح المجموعة.')}
};

async function loadRoom() {
  let draft;
  if(preview)try{draft=JSON.parse(localStorage.getItem('athar.dashboard.draft.v1'))}catch{}
  const data=draft||await (await fetch('catalog.json',{cache:'no-store'})).json();
  current.items=data.products.filter(p=>p&&p.visible!==false&&p.id&&typeof p.name==='string'&&
    typeof p.image==='string'&&/^(assets\/[a-zA-Z0-9._/-]+$|data:image\/(webp|png|jpeg);base64,|https:\/\/)/.test(p.image))
    .map(p=>({...p,shape:profile(p.image)}));
  if(!current.items.length)throw new Error('Empty catalog');
  const initial=current.items.find(p=>p.id===params.get('piece'))||
    current.items.find(p=>p.id==='mirror-gold')||current.items[0];
  for(const item of current.items) {
    const button=node('button','choice');
    button.type='button';
    button.dataset.piece=item.id;
    button.append(artwork(item),document.createTextNode(item.name));
    button.onclick=()=>{select(item);chooser.close()};
    choices.append(button);
  }
  select(initial);
  await Promise.all([$('morning').decode(),...[...$('spots').querySelectorAll('img')].map(img=>img.decode().catch(()=>{}))]);
  $('loading').hidden=true;
  // Decode the smaller previews outside the initial render so the picker opens populated.
  for(const img of choices.querySelectorAll('img'))img.decode().catch(()=>{});
  for(const id of ['try','change','add'])$(id).disabled=false;
}
loadRoom().catch(()=>{
  $('loading').replaceChildren('تعذّر تحميل الغرفة. ',Object.assign(document.createElement('a'),{href:'products.html',textContent:'تصفّح المجموعة'}));
});
