const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const contacts={moveis:{phone:'5566996261453',message:'Olá, Luiz! Gostaria de um orçamento de móveis planejados.'},marmoraria:{phone:'5566999346010',message:'Olá, Guilherme! Gostaria de um orçamento de marmoraria.'},financeiro:{phone:'5566999801101',message:'Olá, Tamiris! Gostaria de falar com o setor financeiro.'}};
function wa(sector,message){return 'https://wa.me/'+contacts[sector].phone+'?text='+encodeURIComponent(message||contacts[sector].message)}
$$('[data-contact]').forEach(a=>a.href=wa(a.dataset.contact));
let contactDialog=$('#contact-dialog'),photoDialog=$('#photo-dialog');
$$('.contact-open').forEach(b=>b.addEventListener('click',()=>contactDialog.showModal()));
$$('dialog').forEach(d=>{ $('.close-dialog',d).addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()})});
const menu=$('.menu-toggle'),nav=$('.nav nav');menu.addEventListener('click',()=>{let active=nav.classList.toggle('open');menu.setAttribute('aria-expanded',active);menu.setAttribute('aria-label',active?'Fechar menu':'Abrir menu')});$$('.nav nav a').forEach(a=>a.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu')});
const gallery=$('#project-carousel'),track=$('.project-track',gallery),prev=$('#gallery-prev'),next=$('#gallery-next'),status=$('#gallery-status');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const originals=$$('.project',track);
const portfolio=$('#projetos');
const FIRST_DELAY=400, AUTO_INTERVAL=1900, AUTO_DURATION=1150, MANUAL_DURATION=720, MANUAL_DELAY=2400;
let position=0,step=0,period=0,limit=0,loop=false,visible=false,focusWithin=false,userPaused=false;
let motion=null,autoTimer=0,lastWidth=0,holdUntil=0,gesture=null,suppressClickUntil=0;
function cards(){return originals.filter(p=>!p.hidden)}
function clamp(x,lo,hi){return Math.max(lo,Math.min(hi,x))}
function paint(x){
 position=x;
 track.style.transform='translate3d('+(-x)+'px,0,0)';
}
function stopAuto(){clearTimeout(autoTimer);autoTimer=0}
function stopMotion(){
 if(motion){cancelAnimationFrame(motion.raf);motion=null}
 gallery.classList.remove('is-sliding')
}
function normalize(){
 if(!loop||!period)return;
 // Same photographs exist on both ends; switch only between identical alignments.
 if(position<period-.5||position>=2*period-.5)paint(period+((position-period)%period+period)%period)
}
function updateGallery(){
 const list=cards(),rect=gallery.getBoundingClientRect();
 const indexes=[...new Set($$('.project:not([hidden])',track).filter(p=>{const r=p.getBoundingClientRect();return r.right>rect.left+12&&r.left<rect.right-12}).map(p=>Number(p.dataset.galleryIndex)+1))];
 const contiguous=indexes.length>1&&indexes.every((n,i)=>i===0||n===indexes[i-1]+1);
 const text=indexes.length?(contiguous?indexes[0]+'–'+indexes.at(-1):indexes.join(', '))+' de '+list.length+' projetos':(list.length?'1 de '+list.length+' projetos':'Nenhum projeto');
 if(status.textContent!==text)status.textContent=text;
 prev.disabled=!loop&&position<2;next.disabled=!loop&&position>=limit-2;
 const available=loop&&!reduced.matches;
 const action=available?(userPaused?'Retomar apresentação automática':'Pausar apresentação automática'):'Apresentação automática indisponível';
 status.setAttribute('aria-label',text+'. '+action);
 status.setAttribute('aria-disabled',String(!available));
 status.title=available?action:'';
 status.classList.toggle('is-paused',userPaused)
}
function scheduleAuto(delay=AUTO_INTERVAL){
 stopAuto();
 if(!loop||!visible||userPaused||reduced.matches||focusWithin||photoDialog.open||document.hidden||motion||gesture)return;
 autoTimer=setTimeout(()=>{autoTimer=0;shiftGallery(1,true)},Math.max(delay,holdUntil-Date.now(),0))
}
function cloneCard(el){
 const copy=document.createElement('div');copy.className=el.className;
 for(const [key,value] of Object.entries(el.dataset))copy.dataset[key]=value;
 copy.dataset.clone='true';copy.setAttribute('aria-hidden','true');copy.innerHTML=el.innerHTML;
 const img=copy.querySelector('img');if(img){img.loading='eager';img.alt=''}
 return copy
}
function rebuild(reset=false){
 if(!gallery.clientWidth)return;
 stopAuto();stopMotion();gesture=null;
 const oldIndex=step?Math.round((position-(loop?period:0))/step):0;
 $$('[data-clone]',track).forEach(el=>el.remove());
 const list=cards();list.forEach((el,i)=>el.dataset.galleryIndex=i);
 paint(0);
 const gap=parseFloat(getComputedStyle(track).columnGap)||0;
 const width=list[0]?.getBoundingClientRect().width||0;
 const viewport=track.clientWidth;
 step=width+gap;
 limit=Math.max(0,list.length*step-gap-viewport);
 loop=list.length>1&&limit>2;
 period=loop?step*list.length:0;
 if(loop){const before=document.createDocumentFragment(),after=document.createDocumentFragment();list.forEach(el=>{before.append(cloneCard(el));after.append(cloneCard(el))});track.prepend(before);track.append(after)}
 const i=reset?0:((oldIndex%Math.max(list.length,1))+list.length)%Math.max(list.length,1);
 paint(loop?period+i*step:clamp(i*step,0,limit));
 updateGallery();scheduleAuto(FIRST_DELAY)
}
function complete(target){
 stopMotion();paint(target);normalize();updateGallery();scheduleAuto()
}
function slideTo(target,duration,auto=false){
 stopAuto();stopMotion();
 const from=position;
 if(Math.abs(target-from)<.5||reduced.matches){complete(target);return}
 const m={from,target,elapsed:0,last:null,raf:0};
 motion=m;gallery.classList.add('is-sliding');
 // Animate the actual persistent track, without transferring the position to scrollLeft.
 // Limit elapsed time per rendered frame: a stalled desktop does not skip the remaining slide.
 function tick(now){
  if(motion!==m)return;
  const delta=m.last===null?16:Math.min(50,Math.max(0,now-m.last));m.last=now;m.elapsed+=delta;
  const t=Math.min(1,m.elapsed/duration);
  const ease=t*t*(3-2*t);
  paint(from+(target-from)*ease);
  if(t<1)m.raf=requestAnimationFrame(tick);else complete(target)
 }
 m.raf=requestAnimationFrame(tick)
}
function shiftGallery(dir,automatic=false){
 if(!step)return;
 if(!automatic)holdUntil=Date.now()+MANUAL_DELAY;
 const base=motion?.target??position;
 stopMotion();
 let target=loop?period+(Math.round((base-period)/step)+dir)*step:clamp(Math.round(base/step+dir)*step,0,limit);
 if(loop)target=clamp(target,0,Math.max(0,3*period-track.clientWidth));
 slideTo(target,automatic?AUTO_DURATION:MANUAL_DURATION,automatic)
}
function settleGesture(e,cancel=false){
 if(!gesture||gesture.id!==e.pointerId)return;
 const g=gesture;gesture=null;
 if(g.dragged){
  suppressClickUntil=Date.now()+350;holdUntil=Date.now()+MANUAL_DELAY;
  const base=g.base;
  const delta=position-g.from;
  const sign=delta>0?1:-1;
  let index=Math.round((position-base)/step);
  if(!cancel&&Math.abs(delta)>Math.min(60,step*.18)&&index===Math.round((g.from-base)/step))index+=sign;
  let target=base+index*step;
  if(!loop)target=clamp(target,0,limit);
  slideTo(target,MANUAL_DURATION)
 }else if(!photoDialog.open)scheduleAuto(FIRST_DELAY)
}
gallery.addEventListener('pointerdown',e=>{
 if(e.button!==0||!step)return;
 stopAuto();stopMotion();
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,from:position,base:loop?period:0,dragged:false}
});
gallery.addEventListener('pointermove',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.dragged){
  if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){gesture=null;scheduleAuto(FIRST_DELAY);return}
  if(Math.abs(dx)<8||Math.abs(dx)<=Math.abs(dy))return;
  g.dragged=true;gallery.classList.add('is-sliding');
  try{gallery.setPointerCapture(e.pointerId)}catch{}
 }
 let x=g.from-dx;
 if(!loop)x=clamp(x,0,limit);
 else x=clamp(x,0,Math.max(0,period*3-track.clientWidth));
 paint(x)
});
window.addEventListener('pointerup',e=>settleGesture(e));
window.addEventListener('pointercancel',e=>settleGesture(e,true));
gallery.addEventListener('wheel',e=>{
 if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)&&!e.shiftKey)return;
 e.preventDefault();
 if(holdUntil>Date.now()&&motion)return;
 shiftGallery((e.deltaX||e.deltaY)>0?1:-1)
},{passive:false});
gallery.addEventListener('dragstart',e=>e.preventDefault());
portfolio.addEventListener('focusin',()=>{
 const focused=document.activeElement;
 focusWithin=Boolean(focused?.matches(':focus-visible'));
 if(!focusWithin)return;
 stopAuto();stopMotion();
 if(originals.includes(focused)&&!focused.hidden){
  const r=focused.getBoundingClientRect(),v=gallery.getBoundingClientRect();
  if(r.left<v.left||r.right>v.right){paint(loop?period+Number(focused.dataset.galleryIndex)*step:clamp(Number(focused.dataset.galleryIndex)*step,0,limit))}
 }
 updateGallery()
});
portfolio.addEventListener('focusout',()=>requestAnimationFrame(()=>{focusWithin=portfolio.contains(document.activeElement)&&Boolean(document.activeElement?.matches(':focus-visible'));scheduleAuto(FIRST_DELAY)}));
prev.onclick=()=>shiftGallery(-1);next.onclick=()=>shiftGallery(1);
status.onclick=()=>{
 if(!loop||reduced.matches)return;
 userPaused=!userPaused;
 if(userPaused){stopAuto();if(motion)complete(motion.target)}
 else{holdUntil=0;focusWithin=false;scheduleAuto(FIRST_DELAY)}
 updateGallery()
};
gallery.addEventListener('keydown',e=>{if(e.target!==gallery)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shiftGallery(e.key==='ArrowLeft'?-1:1)}});
if('ResizeObserver' in window)new ResizeObserver(()=>{const w=gallery.clientWidth;if(w&&Math.abs(w-lastWidth)>1){lastWidth=w;rebuild()}}).observe(gallery);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting&&entry.intersectionRatio>=.10;
 if(visible)scheduleAuto(FIRST_DELAY);else stopAuto()
},{threshold:[0,.10]}).observe(gallery);else visible=true;
document.addEventListener('visibilitychange',()=>document.hidden?stopAuto():scheduleAuto(FIRST_DELAY));
reduced.addEventListener('change',()=>{if(reduced.matches){stopAuto();if(motion)complete(motion.target)}else scheduleAuto(FIRST_DELAY);updateGallery()});
$$('[data-filter]').forEach(b=>b.onclick=()=>{$$('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});originals.forEach(p=>p.hidden=b.dataset.filter!=='all'&&p.dataset.category!==b.dataset.filter);holdUntil=Date.now()+MANUAL_DELAY;rebuild(true)});
gallery.addEventListener('click',e=>{if(Date.now()<suppressClickUntil)return;const p=e.target.closest('.project');if(!p)return;stopAuto();stopMotion();$('#photo-large').src=p.dataset.image;$('#photo-large').alt=p.dataset.title;$('#photo-title').textContent=p.dataset.title;const source=$('#photo-source');source.hidden=!p.dataset.source;if(p.dataset.source)source.href=p.dataset.source;photoDialog.showModal()});
photoDialog.addEventListener('close',()=>{holdUntil=Date.now()+MANUAL_DELAY;scheduleAuto(FIRST_DELAY)});
lastWidth=gallery.clientWidth;rebuild(true);
$$('.material-contact').forEach(b=>b.onclick=()=>window.open(wa('marmoraria','Olá, Guilherme! Gostaria de consultar as opções de '+b.dataset.material+' para meu projeto.'),'_blank','noopener'));
const stoneNames={marble:'Mármore',granite:'Granito',quartzite:'Quartzito',compact:'Lâmina ultracompacta'},woodNames={oak:'Carvalho',walnut:'Nogueira',sand:'Areia',offwhite:'Off-white'};
window.rochaSelection={stone:'quartzite',wood:'oak'};
for(const type of ['stone','wood']){$$('[data-'+type+']').forEach(b=>b.onclick=()=>{const value=b.dataset[type];window.rochaSelection[type]=value;$$('[data-'+type+']').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});window.dispatchEvent(new CustomEvent('rocha-material',{detail:{type,value}}))})}
$('#studio-contact').onclick=()=>{const s=window.rochaSelection,msg='Olá! Explorei a cozinha 3D da Rocha e gostaria de orçamento para a combinação: '+stoneNames[s.stone]+' e marcenaria em acabamento '+woodNames[s.wood]+'.';$$('.dialog-links a').forEach(a=>a.href=wa(a.dataset.contact,a.dataset.contact==='financeiro'?undefined:msg));contactDialog.showModal()};contactDialog.addEventListener('close',()=>$$('.dialog-links a').forEach(a=>a.href=wa(a.dataset.contact)));
$('#year').textContent=new Date().getFullYear();
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target)}}),{rootMargin:'0px 0px -35px',threshold:.08});$$('.section-head,.solution,.material-grid,.about>div,.process,.faq-list,.contact-grid,.locations').forEach(e=>{e.classList.add('reveal');observer.observe(e)})}
