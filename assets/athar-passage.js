// A forward camera on a single native scroll track. Each print sits on one
// side of the aisle. Focal length, lateral offsets and height scale together.
(() => {
  const root = document.getElementById('hallway');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const stage = $('.ap-stage'), intro = $('.ap-intro'), ending = $('.ap-ending');
  const view = $('.ap-view'), meter = $('.ap-meter'), counter = $('.ap-meter b');
  const chapter = $('.ap-meter span'), trace = $('.ap-trace'), arches = $('.ap-arches');
  const prints = [...root.querySelectorAll('.ap-gallery li')].map((el, index) => ({
    el, caption:el.querySelector('span'), side:index%2 ? 1 : -1,
    ratio:index===5 || index===7 ? 1 : 1.25
  }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce), (max-height: 355px)');
  const portrait = matchMedia('(max-width: 860px) and (orientation: portrait)');
  const clamp = n => Math.min(1,Math.max(0,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = (a,b,p) => {
    const t=clamp((p-a)/(b-a));
    return t*t*(3-2*t);
  };
  const num = n => String(n).padStart(2,'0').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  let w,h,pin,travel,unit,eye,depth,active=false,frame=0,previous=0,progress=null;

  function setText(node,alpha){
    node.style.opacity=alpha;
    node.style.transform='translateY('+(1-alpha)*15+'px)';
    node.style.visibility=alpha>.005 ? 'visible' : 'hidden';
    node.inert=alpha<.55;
  }

  function draw(p){
    const phone=portrait.matches;
    const start=1-ease(.008,.065,p);
    const finish=ease(.908,.968,p);
    const across=phone ? .5 : mix(.373,.5,ease(.05,.20,p));
    const x=w*across;
    const y=mix(eye,h*.455,ease(.02,.20,p));
    const camera=p*depth;
    const endW=Math.min(w*.62,h*.60);
    setText(intro,start);
    setText(ending,finish);

    // Approach the small opening between the walls, then reveal the full
    // photograph. Keep the original photo undistorted at every aspect ratio.
    const opening=endW/(1+Math.max(0,.86-p)*7);
    const lane=phone ? unit*.64+opening*.24 : unit*1.12;
    const expand=ease(.827,.963,p);
    const halfW=mix(opening*.5,w*.5,expand);
    const halfH=mix(opening*.625,h*.5,expand);
    const midY=mix(y,h*.5,expand);
    const box=[midY-halfH,w-x-halfW,h-midY-halfH,x-halfW].map(v=>Math.max(0,v).toFixed(2)+'px');
    view.style.clipPath='inset('+box.join(' ')+')';
    view.style.setProperty('--ap-vignette',ease(.78,.95,p));
    view.style.opacity=.74+.26*ease(.48,.88,p);
    // Keep the sunlit arch (70% across the photo) in the opening until
    // the frame expands. The text stays fixed in the full-width view.
    const zoom=1.32;
    const shift=(across-.5-.20*zoom)*(1-expand);
    arches.style.transform='translateX('+(shift*100)+'%) scale('+mix(zoom,1,expand)+')';

    prints.forEach(({el,caption,side,ratio},index)=>{
      const z=1+(index-camera)*.665;
      const scale=1/Math.max(.12,z);
      const width=unit*scale, height=width*ratio;
      const cx=x+side*lane*scale;
      const cy=y+((index%4===1 || index%4===2) ? -.16 : .055)*width;
      const left=cx-width/2, top=cy-height/2;
      const visible=z>.13 && z<5.1 && left<w+8 && left+width>-8 && p<.87;
      el.style.visibility=visible?'visible':'hidden';
      if(!visible)return;
      const focus=1-ease(1.04,2.6,z);
      const opacity=ease(.16,.58,z)*(1-ease(3.7,5.1,z))*(1-ease(.76,.85,p));
      el.style.opacity=opacity;
      el.style.zIndex=prints.length-index;
      el.style.transform='translate3d('+left+'px,'+top+'px,0) scale('+scale+')';
      const photo=el.firstElementChild;
      photo.style.transform='perspective('+(unit*2.65)+'px) rotateY('+(-side*11)+'deg)';
      photo.style.filter='brightness('+(.28+.72*focus)+') blur('+((1-focus)*3.6)+'px)';
      caption.style.opacity=ease(.6,.89,z)*(1-ease(1.1,1.57,z));
    });

    trace.style.strokeDashoffset=1-ease(.455,.547,p);
    meter.style.opacity=ease(.088,.17,p)*(1-ease(.78,.87,p));
    meter.style.setProperty('--ap-progress',clamp(p/.84));
    const i=Math.min(prints.length-1,Math.round(camera));
    const label=i<2?'أروقة القاهرة':i<5?'بين العقود والنوافذ':i===5?'نبحث عمّا بقي من النقش':i===6?'نكرّر البتلة لنُكمل الزهرة':'من مجموعة أثر';
    if(chapter.textContent!==label)chapter.textContent=label;
    if(counter.textContent!==num(i+1))counter.textContent=num(i+1);
  }

  function update(now){
    frame=0;
    if(!active || !travel || reduce.matches)return;
    const wanted=clamp((pin-root.getBoundingClientRect().top)/travel);
    const dt=Math.min(.075,(now-previous)/1000);
    previous=now;
    // Don't lag behind anchors, or miss the final frame during a fast swipe.
    if(progress===null || Math.abs(wanted-progress)>.22 || wanted===0 || wanted===1)progress=wanted;
    else progress=mix(progress,wanted,1-Math.exp(-dt*13));
    if(Math.abs(progress-wanted)<.00008)progress=wanted;
    draw(progress);
    if(progress!==wanted)wake();
  }
  function wake(){
    if(!frame && active && !reduce.matches)frame=requestAnimationFrame(update);
  }
  function measure(){
    if(reduce.matches)return;
    w=stage.clientWidth;h=stage.clientHeight;
    pin=parseFloat(getComputedStyle(stage).top)||0;
    travel=Math.max(1,root.offsetHeight-h);
    const phone=portrait.matches;
    eye=phone ? Math.min(h*.30,Math.max(1,intro.offsetTop)*.47) : h*.44;
    unit=phone ? Math.min(w*.393,eye*1.25) : Math.min(w*.218,h*.41);
    depth=(prints.length-.05)/.804;
    stage.style.setProperty('--ap-width',unit+'px');
    progress=null;
    wake();
  }
  function mode(){
    root.classList.toggle('ap-moving',!reduce.matches);
    if(reduce.matches){
      cancelAnimationFrame(frame);frame=0;
      [intro,ending,view,arches,trace,...prints.flatMap(p=>[p.el,p.el.firstElementChild,p.caption])]
        .forEach(node=>node.removeAttribute('style'));
      intro.inert=ending.inert=false;
      return;
    }
    measure();
    if(w && h)draw(clamp((pin-root.getBoundingClientRect().top)/travel));
  }
  mode();
  const observer=new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;
    if(active){measure();wake()}
    else{cancelAnimationFrame(frame);frame=0;progress=null}
  },{rootMargin:'300px 0px'});
  observer.observe(root);
  const resize=new ResizeObserver(measure);
  resize.observe(stage);resize.observe(intro);
  reduce.addEventListener('change',mode);
  portrait.addEventListener('change',measure);
  window.addEventListener('scroll',wake,{passive:true});
})();
