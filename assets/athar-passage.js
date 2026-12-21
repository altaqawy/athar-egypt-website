// A forward camera on a single native scroll track. Each print sits on one
// side of the aisle. Focal length, lateral offsets and height scale together.
(() => {
  const root = document.getElementById('hallway');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const stage = $('.ap-stage'), intro = $('.ap-intro'), ending = $('.ap-ending');
  const view = $('.ap-view'), meter = $('.ap-meter'), counter = $('.ap-meter b');
  const chapter = $('.ap-meter span'), trace = $('.ap-trace'), arches = $('.ap-arches');
  const room = $('.ap-room');
  // Compare the two finishes without moving the camera or reloading the page.
  const tones = $('.ap-tones');
  if(tones){
    const syncTone = () => {
      const tone = new URLSearchParams(location.search).get('hallway') === 'black' ? 'black' : 'athar';
      root.dataset.tone = tone;
      tones.querySelector('input[value="'+tone+'"]').checked = true;
    };
    syncTone();
    tones.hidden = false;
    tones.addEventListener('change', event => {
      const tone = event.target.value;
      root.dataset.tone = tone;
      const url = new URL(location.href);
      url.searchParams.set('hallway', tone);
      if(!['#passage-study','#passage-end'].includes(url.hash)) url.hash = 'hallway';
      history.replaceState(history.state, '', url);
    });
    window.addEventListener('popstate', syncTone);
    window.addEventListener('pageshow', syncTone);
  }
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
  let w,h,pin,travel,unit,firstSize,eye,depth,active=false,frame=0,previous=0,progress=null;

  function setText(node,alpha){
    node.style.opacity=alpha;
    node.style.transform='translateY('+(1-alpha)*15+'px)';
    node.style.visibility=alpha>.005 ? 'visible' : 'hidden';
    node.inert=alpha<.55;
  }

  // Project the walls and the opening from the same camera. The floor
  // intersects the end wall 250 units below the camera, just under the sill.
  function drawRoom(p,x,y){
    const span=Math.min(w,h);
    const approach=ease(.752,.94,p);
    const distant=span*.16/(1-.6*p);
    const full=Math.max(w,h*.8)*1.01;
    const door=distant*Math.pow(full/distant,approach);
    const focal=span*.86;
    const cameraZ=focal*(1-400/door);
    const horizon=mix(y,h*.5+door*.075,ease(.84,.94,p));
    room.hidden=approach===1;
    if(!room.hidden){
      room.style.setProperty('--ap-camera',
        'translate('+x+'px,'+horizon+'px) perspective('+focal+'px) translateZ('+cameraZ+'px)');
    }
    // The jamb's clear opening runs from -280 to +220 in wall coordinates.
    const top=Math.max(0,horizon-.70*door);
    const bottom=Math.max(0,h-horizon-.55*door);
    const left=Math.max(0,x-.5*door);
    const right=Math.max(0,w-x-.5*door);
    view.style.clipPath=approach===1 ? 'none' :
      'inset('+[top,right,bottom,left].map(n=>n.toFixed(2)+'px').join(' ')+')';

    // Track the centre of the *visible* opening, even when it passes the
    // screen edges. Pan from the right-hand arch to the full photograph.
    const cover=Math.max(1-(left+right)/w,1-(top+bottom)/h);
    const scale=.20+.80*cover;
    const pan=Math.min(w*.21*scale,(w*scale-w+left+right)*.49);
    const dx=(left-right)/2-pan*ease(.8,1.5,w/h);
    const dy=(top-bottom)/2;
    arches.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')';
    view.style.setProperty('--ap-vignette',ease(.954,.989,p));
    stage.style.setProperty('--ap-shade',1-ease(.80,.94,p));
    view.style.opacity=.29+.71*ease(.57,.795,p);
  }

  function draw(p){
    const phone=portrait.matches;
    const enter=ease(.014,.117,p);
    const camera=p*depth;
    const x=w*(phone ? .5 : mix(.354,.5,enter));
    const y=mix(eye,h*(phone ? .407 : .45),enter);
    setText(intro,1-ease(.004,.064,p));
    setText(ending,ease(.957,.993,p));
    drawRoom(p,x,y);

    prints.forEach(({el,caption,side,ratio},index)=>{
      const z=1+(index-camera)*.72;
      const scale=1/Math.max(.2,z);
      const size=phone ? mix(firstSize,unit,enter) : unit;
      const width=size*scale, height=width*ratio;
      // On narrow screens one print passes in front of the next. It moves
      // to the side of the lens only when reaching the foreground.
      const lane=phone ? mix(.50,.16,enter)+.15*ease(1,1.8,z) : mix(.68,.77,enter);
      const sweep=ease(1.29,2.54,scale);
      const cx=x+side*(width*lane+w*.72*sweep);
      const cy=y+((index%4===1 || index%4===2) ? -.16 : .11*enter)*width;
      const left=cx-width/2, top=cy-height/2;
      const visible=z>.31 && z<4.5 && left<w+8 && left+width>-8 && p<.795;
      el.style.visibility=visible?'visible':'hidden';
      if(!visible)return;
      const focus=1-ease(1.03,2.6,z);
      const opacity=ease(.31,.54,z)*(1-ease(3.2,4.5,z))*(1-ease(.736,.795,p));
      el.style.opacity=opacity;
      el.style.zIndex=prints.length-index;
      el.style.transform='translate3d('+left+'px,'+top+'px,0) scale('+(width/unit)+')';
      const photo=el.firstElementChild;
      photo.style.transform='perspective('+(unit*2.65)+'px) rotateY('+(-side*11)+'deg)';
      photo.style.filter='brightness('+(.48+.52*focus-.30*ease(1.08,1.85,scale))+') blur('+((1-focus)*1.65)+'px)';
      caption.style.opacity=ease(.67,.91,z)*(1-ease(1.1,1.48,z));
    });

    trace.style.strokeDashoffset=1-ease(.438,.52,p);
    meter.style.opacity=ease(.088,.17,p)*(1-ease(.702,.769,p));
    meter.style.setProperty('--ap-progress',clamp(p/.73));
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
    eye=phone ? Math.max(46,Math.min(h*.30,(intro.offsetTop-58)*.495)) : h*.44;
    unit=phone ? Math.min(w*.60,h*.418) : Math.min(w*.228,h*.43);
    firstSize=Math.min(w*.446,eye*1.31);
    depth=(prints.length-.1)/.77;
    stage.style.setProperty('--ap-width',unit+'px');
    progress=null;
    wake();
  }
  function mode(){
    root.classList.toggle('ap-moving',!reduce.matches);
    if(reduce.matches){
      cancelAnimationFrame(frame);frame=0;
      stage.style.removeProperty('--ap-shade');
      [intro,ending,view,arches,trace,meter,...prints.flatMap(p=>[p.el,p.el.firstElementChild,p.caption])]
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
