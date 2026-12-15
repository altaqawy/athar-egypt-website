/* Athar | From a signature to eight petals | original vector artwork */
(() => {
 'use strict';
 if(window.AtharIntro)return;
 const art=["M333.507 69.441 C352.6899 74.333 367.681 60.331 369.886 58.201 C379.517 48.898 381.86 37.592 382.519 33.352 C377.6459 36.206 373.324 37.694 370.317 38.516 C367.751 39.217 349.29 44.059 341.4 35.538 C339.814 33.826 339.426 32.468 339.308 31.771 C338.424 26.554 344.9639 21.78 346.1849 20.888 C348.215 19.407 350.017 18.091 352.5779 17.852 C359.567 17.201 364.574 25.283 364.775 25.618 C365.6509 24.424 367.512 21.531 367.558 17.559 C367.618 12.32 364.488 8.011 361.368 5.887 C354.191 1 343.7659 5.429 338.558 9.096 C330.908 14.484 322.676 26.563 327.441 38.754 C330.8519 47.482 339.658 53.422 349.707 53.852 C342.7449 56.032 330.0759 58.729 316.6559 53.87 C314.356 53.038 312.256 52.063 310.351 51.02 C311.825 53.653 318.954 65.73 333.507 69.441 Z", "M266.895 183.053 C282.421 197.156 311.902 216.069 331.355 198.861 C339.912 191.292 343.5569 189.118 352.7939 189.466 C367.106 190.003 382.5389 198.635 392.231 208.202 C395.324 211.255 406.5519 185.177 407.261 183.299 C409.207 178.144 416.71 161.38 411.632 156.367 C402.092 146.95 388.517 138.077 375.1539 134.358 C362.861 130.936 356.449 139.416 349.481 148.457 C334.4449 167.963 301.96 149.491 285.2839 134.343 C284.04 133.212 257.597 174.607 266.895 183.053 Z", "M438.515 232.2032 C438.894 229.5592 439.743 222.7442 439.194 212.4342 C438.764 204.3452 438.166 193.1062 435.29 192.6902 C433.645 192.4512 431.041 199.5122 430.489 200.5212 C424.201 212.0222 391.74 228.9612 359.587 232.6662 C343.603 234.5082 330.103 232.5502 322.889 231.3602 C314.139 229.9162 305.492 227.9652 296.958 225.5522 C284.332 221.9822 270.975 218.6682 257.584 219.6752 C244.758 220.6392 232.125 225.3542 221.529 232.5902 C210.04 240.4362 199.706 249.8922 189.278 259.0592 C166.155 279.3862 141.027 301.3752 110.279 309.1302 C107.405 309.8552 104.498 310.4452 101.567 310.8862 C77.392 314.5232 35.443 311.4062 13.791 291.9142 C11.272 289.6472 4.215 284.2102 2.935 285.4742 C1 287.3742 11.991 305.1882 25.726 318.8622 C52.284 345.2852 84.219 351.2832 94.391 352.8312 C104.642 354.3962 115.22 354.6102 126.04 353.3482 C149.5 350.6112 169.802 339.4682 188.761 325.8992 C199.652 318.1042 210.634 309.7232 221.111 301.0542 C227.659 295.6352 233.869 289.0462 241.693 285.0642 C249.086 281.3012 258.115 281.4192 266.166 282.2052 C276.933 283.2572 287.348 286.1822 297.7531 288.9842 C319.56 294.8552 342.159 296.3722 364.502 293.0632 C382.704 290.3672 401.349 284.5912 415.974 273.0542 C426.242 264.9542 433.461 254.1902 436.704 241.5052 C437.596 237.7892 438.419 232.8762 438.515 232.2032 Z", "M475.6981 130.7956 C457.967 97.3175 434.621 67.1425 407.9641 40.2146 C407.6681 39.9146 407.371 39.6156 407.0731 39.3166 C405.3621 37.5966 403.639 35.8886 401.905 34.1926 C398.2601 30.6286 386.303 58.2965 385.4701 60.5016 C383.209 66.4906 374.472 85.2915 380.4191 91.1065 C402.7101 112.9055 423.3431 137.3856 440.384 163.5346 C446.011 172.1706 451.136 181.3385 455.196 190.8946 C457.949 199.3996 459.85 209.1056 459.9211 219.8015 C459.9691 226.9085 459.918 240.5276 453.1151 255.5446 C443.0521 277.7566 425.8651 286.9456 427.3311 289.1316 C429.3671 292.1676 467.201 281.2316 485.5771 255.2086 C509.2621 221.6656 498.1671 177.2506 481.876 143.0775 C479.902 138.9356 477.8411 134.8416 475.6981 130.7956 Z", "M284.0975 115.3099 C297.8735 127.8849 321.9344 144.7839 339.9495 130.7389 C347.8295 124.5959 352.3425 115.0179 355.2245 105.6679 C356.6785 100.9469 357.6205 96.1169 358.1725 91.2099 C358.2745 90.2989 359.3075 81.0829 356.4725 83.2829 C340.9645 95.3129 314.2305 76.9919 302.5785 66.3559 C299.2505 63.3189 289.1844 87.0199 288.4424 88.9849 C286.5765 93.9289 278.9084 110.5729 284.0975 115.3099 Z"];
 const trajectories=[
   // stroke, silhouette index, width, start and finish as fractions of the animation
   ['M375 43 C420 87 465 140 476 195 C484 233 472 268 422 291',3,88,.023,.095],
   ['M437 185 C438 245 376 280 293 255 C221 232 196 306 122 328 Q50 349 -5 278',2,89,.099,.226],
   ['M420 190 C365 142 365 167 336 177 Q309 189 263 146',1,70,.233,.275],
   ['M368 99 Q337 131 280 77',4,80,.282,.31],
   ['M371 28 C359 1 338 10 331 27 Q328 56 383 32',0,31,.316,.354],
   ['M392 33 Q358 76 306 50',0,34,.354,.375]
 ];
 const ink='#5A696E', ivory='#FFF9ED', pivot='translate(-5.85 -288.56)';
 const clamp=x=>Math.max(0,Math.min(x,1));
 const S=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 const A=(node,key,val)=>node.setAttribute(key,val);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 600px), (pointer: coarse)').matches;
 const duration=4800;
 let active=null, slow=false;
 const marks=art.map(d=>'<path d="'+d+'"/>').join('');
 const penPaths=trajectories.map(([d,j,w],i)=>`<g clip-path="url(#cut${j})"><path d="${d}" pathLength="1" stroke-width="${w}" stroke-dasharray="1 2" stroke="#5A696E"/><path d="${d}" pathLength="1" stroke-width="${w+2}" stroke-dasharray="${i<2?.028:.074} 2" stroke="#C59962"/></g>`).join('');
 function build(){
   const el=document.createElement('div');
   el.setAttribute('data-athar-intro',''); el.setAttribute('dir','rtl');
   el.style.cssText='all:initial;display:block;position:fixed;inset:0;overflow:hidden;z-index:2147483647;touch-action:none;direction:rtl';
   const root=el.attachShadow({mode:'open'});
   root.innerHTML=`<style>
    *{box-sizing:border-box}
    #stage{position:absolute;inset:0;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 49% 44%,#fffdf6 0,#fff9ed 52%,#f4e7d4 100%)}
    #weave{position:absolute;inset:0;width:100%;height:100%;mask-image:radial-gradient(ellipse closest-side at center,transparent 46%,#000 180%);opacity:.58}
    @media(max-width:600px){#weave{display:none}#flower{width:min(76vw,52vh,520px)}}
    #flower{position:absolute;top:50%;left:50%;width:min(78vw,64vh,760px);height:auto;transform:translate(-50%,-50%);overflow:visible}
    #tools{position:absolute;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:12px;align-items:center;direction:rtl;white-space:nowrap}
    button{font:14px var(--athar-font,'JH Naskh Expanded Medium','Noto Naskh Arabic',serif);cursor:pointer;color:#485b62;background:#fff9ede8;border:1px solid #dbccba;padding:8px 16px;min-height:43px;border-radius:40px;display:flex;align-items:center;gap:9px}
    button:hover{border-color:#94734d}button:focus-visible{outline:2px solid #94734d;outline-offset:2px}
    #slow:before{content:"";width:27px;height:16px;border-radius:50px;background:radial-gradient(circle at 19px 8px,#fff 5px,transparent 5.6px),#acaaa3}
    #slow[aria-pressed=true]:before{background:radial-gradient(circle at 8px 8px,#fff 5px,transparent 5.6px),#5a696e}
    #skip{font-size:13px}
    @media(max-height:410px){#tools{bottom:6px}button{min-height:32px;font-size:12px;padding:4px 12px}#flower{width:min(69vw,55vh)}}
   </style>
   <div id="stage" aria-hidden="true">
   <svg id="weave" xmlns="http://www.w3.org/2000/svg">
    <defs><g id="little">${marks}</g>
    <pattern id="repeat" patternUnits="userSpaceOnUse" width="144" height="144"><g transform="translate(72 72) scale(.143)" fill="#F0DFCD">
    ${Array.from({length:8},(_,k)=>`<use href="#little" transform="rotate(${k*45-3.682}) ${pivot}"/>`).join('')}
    </g></pattern></defs><rect width="100%" height="100%" fill="url(#repeat)"/></svg>
   <svg xmlns="http://www.w3.org/2000/svg" id="flower" viewBox="-550 -550 1100 1100">
    <defs><g id="logo">${marks}</g>
    ${art.map((d,i)=>`<clipPath id="cut${i}"><path d="${d}"/></clipPath>`).join('')}
    <linearGradient id="foil" x1="0" y1="1" x2="1" y2="0">
    <stop stop-color="#996533"/><stop offset=".39" stop-color="#b68a50"/><stop offset=".64" stop-color="#e4bd86"/><stop offset="1" stop-color="#b88852"/></linearGradient>
    <linearGradient id="steel" x1=".05" y1=".9" x2=".9" y2=".07">
    <stop stop-color="#46575C"/><stop offset=".59" stop-color="#5A696E"/><stop offset="1" stop-color="#728287"/></linearGradient>
    </defs>
    <g id="rim" fill="none" stroke="#BD925A" transform="rotate(-31)">
     <circle r="516" pathLength="1" stroke-dasharray="1 1" stroke-width="1.65"/>
     <circle r="530" pathLength="1" stroke-dasharray="1 1" stroke-width="1" transform="rotate(180)"/>
    </g>
    <g id="written" fill="none" stroke-linecap="butt" stroke-linejoin="round">${penPaths}</g>
    <g id="bloom">${Array.from({length:8},(_,j)=>`<g data-copy="${7-j}"><use href="#logo" fill="url(#steel)"/><use href="#logo" fill="url(#foil)"/></g>`).join('')}</g>
   </svg></div>
   <div id="tools"><button type="button" id="slow">عرض بطيء</button><button type="button" id="skip">تخطّي <span aria-hidden="true">←</span></button></div>`;
   const find=id=>root.getElementById(id);
   const [stage,rim,pen,flower,tools,slowBtn,skip]=['stage','rim','written','bloom','tools','slow','skip'].map(find);
   const copies=Array.from(flower.children).reverse();
   const layers=Array.from(pen.children);
   function render(t,cover=1){
     const shift=S(.408,.572,t);
     const release=S(.847,1,t);
     const diag=Math.hypot(innerWidth,innerHeight);
     const compact=innerHeight<=410;
     const flowerWidth=compact?Math.min(innerWidth*.69,innerHeight*.55):Math.min(innerWidth*.78,innerHeight*.64,760);
     const fly=release?diag*560/Math.max(1,flowerWidth):0;
     const spin=S(.579,.781,t);
     const swivel=-3.682*shift+90*spin;
     const size=1.34-.384*shift+.023*S(.63,.738,t)-.04*S(.724,.785,t)+release*.39;
     const originX=-266.15*size*(1-shift),originY=90.56*size*(1-shift);
     const common=`translate(${originX} ${originY}) scale(${size}) rotate(${swivel})`;
     if(t<.377){
       pen.style.display='';flower.style.display='none';
       A(pen,'transform',common+' '+pivot);
       trajectories.forEach(([,j,w,from,to],i)=>{
         const k=clamp((t-from)/(to-from));
         const u=k*.48+.52*k*k*(3-2*k);
         const node=layers[i];
         node.style.display=k>0?'':'none';
         A(node.children[0],'stroke-dashoffset',1-u);
         A(node.children[1],'stroke-dashoffset',(i<2?.028:.074)-u);
         A(node.children[1],'opacity',1-S(.87,1,k));
       });
     }else{
       pen.style.display='none';flower.style.display='';
       A(flower,'transform',common);
       // The master word stays at the origin. Each following copy leaves it
       // one eighth-turn after the previous one, all sharing the same pivot.
       const q=clamp((t-.456)/.248);
       const sweep=315*(q*q*(3-2*q)*.64+q*.36);
       copies.forEach((node,i)=>{
         const theta=i===0?0:Math.max(0,sweep-(i-1)*45);
         const visible=i===0||theta>0;
         node.style.display=visible?'':'none';
         if(!visible)return;
         const fresh=i===0?0:1-S(14,113,theta);
         const glint=1-S(.003,.054,Math.abs(t-(.667+.011*(i===0?7:i-1))));
         A(node,'opacity',i===0?1:S(0,17,theta));
         A(node.children[1],'opacity',Math.max(fresh*(1-S(.684,.751,t)),glint*.81,release*.68));
         A(node,'transform',`rotate(${theta}) translate(${release*fly*.966} ${-release*fly*.42}) rotate(${release*38}) ${pivot}`);
       });
     }
     const rimIn=S(.539,.704,t);
     A(rim.children[0],'stroke-dashoffset',1-rimIn);
     A(rim.children[1],'stroke-dashoffset',1-S(.50,.75,t));
     A(rim,'opacity',rimIn*.68*(1-S(.818,.913,t)));
     A(rim,'transform',`scale(${size}) rotate(${-31+swivel})`);
     stage.style.opacity=mobile?cover*(1-S(.90,1,t)):cover;
     A(flower,'opacity',1-S(.29,.86,release));
     if(release>0&&!mobile){
       const radius=Math.ceil(Math.hypot(innerWidth,innerHeight)*.516);
       const r=radius*release;
       stage.style.maskImage=`radial-gradient(circle at 50% 50%,transparent ${Math.max(0,r-2)}px,#000 ${r}px)`;
     }else stage.style.maskImage='none';
     tools.style.opacity=(1-S(.84,.916,t))*cover;
     tools.style.pointerEvents=t>.905?'none':'auto';
   }
   return {el,tools,render,slowBtn,skip};
 }
 function setSlow(value){
   slow=!!value;
   if(active) A(active.slowBtn,'aria-pressed',String(slow));
   window.dispatchEvent(new CustomEvent('athar-speed',{detail:{slow}}));
 }
 function play(opts={}){
   if(active)return active.done;
   if(reduced.matches&&!opts.manual){opts.swap?.();return Promise.resolve()}
   const ui=build();
   const {el,render,slowBtn,skip,tools}=ui;
   let pos=0,last,raf,settled=false,resolve;
   const ms=Math.min(18000,Math.max(1400,Number(opts.duration)||duration));
   const done=new Promise(r=>resolve=r);
   const prev=document.activeElement;
   
   let switched=false;
   function change(){
     if(!switched){
       switched=true;
       if(typeof opts.swap==='function')opts.swap();
     }
   }
   function end(){
     if(settled)return;
     settled=true;cancelAnimationFrame(raf);
     const focusInside=document.activeElement===el;
     el.remove();window.removeEventListener('keydown',key);window.removeEventListener('pagehide',end);
     reduced.removeEventListener?.('change',end);
     if(focusInside && prev?.isConnected)prev.focus({preventScroll:true});
     active=null;resolve();change();
   }
   function key(e){
     if(e.key==='Escape')end();
     if(e.key==='Tab' && opts.controls!==false){
       e.preventDefault();
       (el.shadowRoot.activeElement===slowBtn?skip:slowBtn).focus();
     }
   }
   function update(now){
     if(settled)return;
     if(last===undefined)last=now;
     pos+=Math.max(0,now-last)/(ms*(slow?2.7:1));last=now;
     if(pos>=1){end();return}
     if(pos>=.55){try{change()}catch(error){end();throw error}}
     render(pos,opts.fadeIn?S(0,.036,pos):1);
     raf=requestAnimationFrame(update);
   }
   active={done,end,slowBtn};
   if(opts.controls===false)tools.style.display='none';
   setSlow(opts.slow??slow);
   slowBtn.onclick=()=>setSlow(!slow);
   skip.onclick=end;
   el.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
   render(0,opts.fadeIn?0:1);
   document.documentElement.append(el);
   window.addEventListener('keydown',key);
   window.addEventListener('pagehide',end);
   reduced.addEventListener?.('change',end);
   raf=requestAnimationFrame(update);
   return done;
 }
 window.AtharIntro=Object.freeze({play,setSlow,skip:()=>active?.end(),get slow(){return slow},get busy(){return !!active},duration});
})();