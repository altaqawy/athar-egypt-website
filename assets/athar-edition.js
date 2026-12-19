import { edition } from './athar-picks.js';
import { profile } from './athar-profiles.js';

const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
const mod = (n, divisor) => ((n % divisor) + divisor) % divisor;
const radians = Math.PI / 180;
const number = n => String(n).padStart(2, '0').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const ease = t => (t = clamp(t,0,1)) * t * (3-2*t);

function mount(root, cfg, open) {
  const $ = selector => root.querySelector(selector);
  const space = $('.af-space'), world = $('.af-world'), canvas = $('.af-canvas');
  const title = $('.af-open'), desc = $('.af-desc'), info = $('.af-info');
  const play = $('.af-play'), nav = $('.af-nav');
  const count = cfg.items.length;
  const speed = cfg.homeGlideSpeed / 100;
  const spacing = cfg.homeGlideSpacing / 100;
  const depth = cfg.homeGlideDepth / 100;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 860px)');
  let width=0, height=0, size=0, lens=0, stride=0;
  // A null target means the track is free (autoplay, paused or under a finger).
  // Only a release or a deliberate navigation requests a snap.
  let position=0, target=null, velocity=0, current=-1;
  let px=0, py=0, aimX=0, aimY=0, drag=null, suppress=false;
  let frame=0, last=0, timer=0, wheelStop=0, running=false, inView=false;
  let auto=cfg.homeGlideAuto, hover=false, first=true, warmed=false;
  let renderer=null, loading=false, failed=false;

  if (!count) {
    title.textContent='ستتوفر مختارات قريبًا';
    title.disabled=true;
    nav.hidden=space.hidden=true;
    root.classList.add('af-empty');
    return;
  }
  nav.hidden=count===1;
  space.classList.toggle('af-static', count===1);
  if(count===1)space.setAttribute('aria-label','عرض تفاصيل القطعة');
  nav.classList.toggle('af-many',count>4);
  $('.af-total').textContent=number(count);
  // One button per real product, shared by both renderers.
  const pieces=cfg.items.map((product,index)=>{
    const button=document.createElement('button'), face=document.createElement('span');
    const shadow=document.createElement('div'), tick=document.createElement('button');
    const image=new Image(), shape=profile(product.image);
    button.type=tick.type='button';
    button.className='af-piece';
    button.setAttribute('aria-label','تفاصيل '+product.name);
    button.setAttribute('aria-haspopup','dialog');
    button.tabIndex=-1;
    if(shape)image.crossOrigin='anonymous';
    image.alt=product.name;
    image.decoding='async';
    image.draggable=false;
    face.className='af-face';
    shadow.className='af-shadow';
    if(shape){
      button.style.setProperty('--shape',shape.clip);
      shadow.style.setProperty('--shape',shape.clip);
      Object.assign(image.style,shape.crop);
    }else{
      button.classList.add('af-photo');
      shadow.hidden=true;
    }
    face.append(image); button.append(face);
    world.append(button); $('.af-shadows').append(shadow);
    tick.className='af-tick';
    tick.setAttribute('aria-label','عرض '+product.name);
    tick.addEventListener('click',()=>select(index));
    $('.af-ticks').append(tick);
    button.addEventListener('click',e=>{
      if((suppress && e.detail) || drag?.moved) return;
      open(product.id);
    });
    return {index,product,button,face,image,shape,shadow,tick};
  });
  const sorted=pieces.slice();
  title.onclick=()=>open(cfg.items[current].id);
  const shortest = d => mod(d+count/2,count)-count/2;
  const select = index => go(position + shortest(index-position));
  function caption(i){
    const prev=current;
    if(i===prev)return;
    current=i;
    const {product}=pieces[i];
    title.textContent=product.name;
    desc.textContent=product.desc||product.sub||'';
    $('.af-current').textContent=number(i+1);
    pieces.forEach(({tick,index})=>tick.setAttribute('aria-current',String(index===i)));
    if(prev>=0 && !reduced.matches && running && info.animate){
      info.getAnimations().forEach(a=>a.cancel());
      info.animate([{opacity:.12,transform:'translateY(9px)'},{opacity:1,transform:'none'}],
        {duration:370/speed,easing:'cubic-bezier(.18,.75,.28,1)'});
    }
  }
  caption(0);

  // Keep the decoded photo visible until the first successful mesh frame.
  async function enhance(){
    if(!running || !warmed || loading || failed || renderer || reduced.matches ||
       pieces.length>10 || !pieces.every(p=>p.shape) || navigator.connection?.saveData) return;
    loading=true;
    try{
      const [{makeRelief}]=await Promise.all([
        import('./athar-relief.js?v=helix1'), ...pieces.map(p=>p.image.decode())
      ]);
      if(!running || reduced.matches)return;
      renderer=makeRelief(canvas,pieces);
      if(renderer){renderer.resize(width,height,lens); wake()}
      else failed=true;
    }catch(error){
      failed=true;
      console.warn('Athar – CSS 3D',error);
    }finally{loading=false}
  }
  function warm(){
    if(warmed)return;
    warmed=true;
    pieces.forEach(item=>{
      const {image,product,button,shadow}=item;
      image.addEventListener('error',()=>{
        if(image.hasAttribute('crossorigin')){
          image.removeAttribute('crossorigin');
          image.src=product.image;
        }else{
          item.broken=true;shadow.hidden=true;button.hidden=true;
        }
      });
      image.src=product.image;
    });
    enhance();
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault(); renderer=null; failed=true;
    space.classList.remove('af-gl');
    wake();
  });
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;enhance()});

  function measure(){
    width=space.clientWidth; height=space.clientHeight;
    if(!width || !height) return;
    // Scale the lens with the artwork so the perspective is consistent on phones.
    // Reserve room for the rising and falling rims even at maximum depth.
    const maxHeightRatio=.54-.102*Math.max(0,depth-1);
    size=Math.min(width*(narrow.matches ? .55 : .435),height*maxHeightRatio);
    lens=size*3.05;
    stride=size*.755*spacing;
    world.style.perspective=lens+'px';
    space.style.setProperty('--size',size+'px');
    if(running)renderer?.resize(width,height,lens);
    wake();
  }

  // Each neighbour is a quarter-turn apart on a horizontal helix. The same
  // world coordinates drive the WebGL reliefs, CSS fallback and hit targets.
  function pose(item) {
    const d=count===1 ? 0 : shortest(item.index-position);
    const distance=Math.abs(d);
    const edge=Math.min(2.45,count/2);
    const fade=count===1 ? 1 : ease((edge-distance)/.32);
    const {button,shadow,face}=item;
    if(item.broken || fade<.002){
      button.hidden=shadow.hidden=true;
      item.opacity=0;
      item.z=-Infinity;
      return;
    }
    const turn=d*Math.PI/2;
    const wave=Math.sin(turn), front=Math.cos(turn);
    const focus=ease(1-distance/1.46);
    const relief=.55+.45*depth;
    const motion=clamp(velocity/5,-1,1);
    const x=d*stride+px*size*.024*focus;
    const y=size*((.04*front-.345*wave)*relief+py*.02*focus);
    const z=size*.47*front*relief;
    const inv=1-z/lens;
    const yaw=(29*front+px*6*focus+motion*5)*radians;
    const pitch=(5*wave-py*5*focus-motion*3)*radians;
    const roll=(-11*wave+px*2*focus+motion*3)*radians;
    const scale=.68+.32*focus;
    const aspect=item.shape?.ratio||1;
    const dx=scale*Math.min(aspect,1), dy=scale/Math.max(aspect,1);
    const opacity=fade*(.44+.56*focus);
    const blur=Math.max(0,distance-.55);
    const beam=-.23+px*.46+py*.19+wave*.58+motion*.14;
    Object.assign(item,{x,y,z,yaw,pitch,roll,width:size*dx,height:size*dy,
      opacity,beam,blur,speed:Math.abs(motion),shade:.92+.10*focus});

    button.hidden=false;
    shadow.hidden=!item.shape;
    button.style.opacity=opacity;
    button.style.pointerEvents=opacity<.2?'none':'auto';
    button.style.zIndex=String(Math.round(1000+z));
    button.style.transform='translate3d('+x+'px,'+y+'px,'+z+'px) rotateZ('+roll+'rad) rotateX('+pitch+'rad) rotateY('+yaw+'rad) scale('+dx+','+dy+')';
    if(!renderer || reduced.matches){
      face.style.setProperty('--shine',beam*114+'%');
      face.style.filter=blur>.01 ? 'blur('+blur+'px)' : 'none';
    }
    if(!shadow.hidden){
      const cast=size*(.042+.046*focus)/inv;
      const left=width*.5+x/inv+cast*.46, top=height*.5+y/inv+cast;
      shadow.style.transform='translate3d('+left+'px,'+top+'px,0) rotate('+roll+'rad) scale('+
        (dx/inv*(Math.cos(yaw)-Math.sin(yaw)*x/(inv*lens))*.97)+','+dy*.96/inv+')';
      shadow.style.opacity=(.17+.095*focus)*opacity;
    }
  }
  function draw(){
    caption(mod(Math.round(position),count));
    pieces.forEach(pose);
    if(!space.classList.contains('af-ready'))space.classList.add('af-ready');
    if(renderer && !reduced.matches){
      renderer.draw(sorted.sort((a,b)=>a.z-b.z));
      space.classList.add('af-gl');
    }
  }

  function updatePlay(){
    play.hidden=!cfg.homeGlideAuto || reduced.matches;
    play.setAttribute('aria-pressed',String(auto));
    play.title=auto?'إيقاف الحركة التلقائية':'تشغيل الحركة التلقائية';
    info.setAttribute('aria-live',auto&&!reduced.matches?'off':'polite');
  }
  function canGlide(){
    return count>1 && auto && !reduced.matches && !drag && !hover && !wheelStop && !timer &&
      !(document.activeElement!==play && root.contains(document.activeElement) &&
        document.activeElement.matches(':focus-visible'));
  }
  function go(next, v=0){
    target=count===1 ? 0 : Math.round(next);
    velocity=v;
    clearTimeout(timer);
    timer=0;
    wake();
  }
  function wake(){
    if(running && !frame)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!running)return;
    const dt=last ? clamp((now-last)/1000,.001,.065) : 1/60;
    last=now;
    if(reduced.matches){
      position=target ?? Math.round(position);
      target=null;
      velocity=px=py=0;
    }else{
      px+=(aimX-px)*(1-Math.exp(-dt*8));
      py+=(aimY-py)*(1-Math.exp(-dt*8));
      if(target!==null && !drag && !wheelStop){
        // Integrate the release spring in small steps even on slower phones.
        const omega=8.5*speed, steps=Math.ceil(dt*140), step=dt/steps;
        for(let i=0;i<steps;i++){
          velocity+=((target-position)*omega*omega-1.8*omega*velocity)*step;
          position+=velocity*step;
        }
        if(Math.abs(target-position)<.0002 && Math.abs(velocity)<.002){
          position=mod(target,count);
          target=null;
          velocity=0;
          if(auto)timer=setTimeout(()=>{timer=0;wake()},1250);
        }
      }else if(target===null && canGlide()){
        // Slow down at each caption without stopping or jumping between products.
        position=mod(position+dt*speed*(.078+.19*Math.sin(Math.PI*position)**2),count);
      }
    }
    draw();
    const parallax=Math.abs(aimX-px)+Math.abs(aimY-py)>.001;
    if(parallax || (target!==null && !drag && !wheelStop) || canGlide())wake();
    else last=0;
  }

  play.onclick=()=>{
    auto=!auto;
    clearTimeout(timer);timer=0;
    updatePlay();wake();
  };
  space.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){
      if(e.target===space){e.preventDefault();open(pieces[current].product.id)}
      return;
    }
    if(count<2 || drag)return;
    const base=target ?? Math.round(position);
    if(e.key==='ArrowLeft')go(base+1);
    else if(e.key==='ArrowRight')go(base-1);
    else if(e.key==='Home')select(0);
    else if(e.key==='End')select(count-1);
    else return;
    e.preventDefault();
  });
  space.addEventListener('pointerdown',e=>{
    if(count<2 || !e.isPrimary || e.button!==0)return;
    clearTimeout(timer);timer=0;
    clearTimeout(wheelStop);wheelStop=0;
    suppress=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,v:0,moved:false};
    if(e.pointerType==='mouse') e.preventDefault();
  });
  space.addEventListener('pointermove',e=>{
    if(!drag) {
      if(e.pointerType==='mouse' && !reduced.matches && running){
        const rect=space.getBoundingClientRect();
        aimX=clamp(2*(e.clientX-rect.left)/width-1,-1,1);
        aimY=clamp(2*(e.clientY-rect.top)/height-1,-1,1);
        wake();
      }
      return;
    }
    if(drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(!drag.moved){
      if(Math.hypot(dx,dy)<7)return;
      if(Math.abs(dy)>Math.abs(dx)){suppress=true;drag=null;wake();return}
      drag.moved=suppress=true;
      drag.base=position;
      target=null;
      space.setPointerCapture(e.pointerId);
      space.classList.add('af-dragging');
    }
    const elapsed=Math.max(4,e.timeStamp-drag.time);
    const instant=clamp((drag.last-e.clientX)*1000/(elapsed*stride),-7,7);
    drag.v=drag.v*.45+instant*.55;
    drag.last=e.clientX;drag.time=e.timeStamp;
    if(reduced.matches)return;
    position=drag.base-dx/stride;
    velocity=drag.v;
    wake();
  });
  function release(e){
    if(!drag || e.pointerId!==drag.id)return;
    // Touch capture transfers from a product to the stage on the first drag.
    // Ignore the child's bubbling loss while the stage still owns the gesture.
    if(e.type==='lostpointercapture' && e.target!==space && space.hasPointerCapture(e.pointerId))return;
    const saved=drag;
    drag=null;
    space.classList.remove('af-dragging');
    if(!saved.moved){wake();return}
    const v=e.type==='pointerup'?saved.v*Math.exp(-Math.max(0,e.timeStamp-saved.time)/85):0;
    if(reduced.matches){
      const step=e.type==='pointerup' && Math.abs(saved.x-saved.last)>=22 ? Math.sign(saved.x-saved.last) : 0;
      go(saved.base+step);
    }else go(position+clamp(v*.16,-1.1,1.1),v*.8);
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])space.addEventListener(event,release);
  space.addEventListener('pointerleave',e=>{
    aimX=aimY=0;
    if(drag && !drag.moved)drag=null;
    wake();
  });
  // Only deliberate horizontal trackpad motion belongs to the scene.
  space.addEventListener('wheel',e=>{
    if(count<2 || !running || drag || e.ctrlKey || Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.35)return;
    e.preventDefault();clearTimeout(timer);timer=0;
    const delta=e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?width:1);
    if(reduced.matches){
      if(!wheelStop)go(Math.round(position)+Math.sign(delta));
    }else{
      target=null;position+=delta/stride;velocity=0;wake();
    }
    clearTimeout(wheelStop);
    wheelStop=setTimeout(()=>{wheelStop=0;if(!reduced.matches)go(position)},135);
  },{passive:false});
  root.addEventListener('focusin',wake);
  root.addEventListener('focusout',()=>queueMicrotask(wake));
  root.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse')return;
    hover=!!e.target.closest('.af-open,.af-link,.af-tick');
    wake();
  });
  root.addEventListener('pointerleave',()=>{hover=false;wake()});

  function visibility(){
    const active=inView && !document.hidden && !document.body.classList.contains('overlay-open')
                  && !document.documentElement.classList.contains('athar-booting');
    if(active===running)return;
    running=active;
    if(!running){
      cancelAnimationFrame(frame);frame=last=0;
      if(drag?.moved || wheelStop)target=Math.round(position);
      clearTimeout(timer);clearTimeout(wheelStop);timer=wheelStop=0;
      drag=null;aimX=aimY=0;hover=false;
      space.classList.remove('af-dragging');
      info.getAnimations().forEach(a=>a.cancel());
      return;
    }
    if(first && !reduced.matches && count>1){position=-.32;target=0}
    first=false;
    warm();measure();enhance();wake();
  }
  // Deep links should land below the sticky navigation once the intro and
  // responsive layout settle. Don't pull back a visitor who already scrolled.
  if(location.hash==='#collection'){
    const intent=new AbortController();
    const cancel=()=>intent.abort();
    for(const name of ['pointerdown','keydown','wheel','touchstart']){
      window.addEventListener(name,cancel,{passive:true,once:true,signal:intent.signal});
    }
    const align=()=>{
      if(!intent.signal.aborted && !document.documentElement.classList.contains('athar-booting') && location.hash==='#collection')
        root.scrollIntoView({block:'start',behavior:'instant'});
    };
    function settle(){
      requestAnimationFrame(align);
      setTimeout(cancel,3500);
    }
    const ready=new MutationObserver(()=>{
      if(!document.documentElement.classList.contains('athar-booting')){
        ready.disconnect(); settle();
      }
    });
    if(document.documentElement.classList.contains('athar-booting')){
      ready.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    }else settle();
    if(document.readyState!=='complete')window.addEventListener('load',align,{once:true,signal:intent.signal});
    document.fonts?.ready.then(align);
    narrow.addEventListener('change',align,{signal:intent.signal});
  }
  updatePlay();
  reduced.addEventListener('change',()=>{
    aimX=aimY=0;
    target=Math.round(position);
    if(reduced.matches){space.classList.remove('af-gl');clearTimeout(timer);timer=0}
    else enhance();
    updatePlay();wake();
  });
  const watch=new MutationObserver(visibility);
  watch.observe(document.body,{attributes:true,attributeFilter:['class']});
  watch.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',visibility);
  new ResizeObserver(measure).observe(space);
  const preload=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){preload.disconnect();warm()}
  },{rootMargin:'400px 0px'});
  preload.observe(space);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility()}).observe(space);
}

window.__atharCatalogReady.then(()=>{
  const node=document.getElementById('collection');
  if(node)mount(node,edition(products,window.__atharCollectionSettings),showDialog);
});
