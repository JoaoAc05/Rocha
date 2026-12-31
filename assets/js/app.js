const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const contacts={moveis:{phone:'5566996261453',message:'Olá, Luiz! Gostaria de um orçamento de móveis planejados.'},marmoraria:{phone:'5566999346010',message:'Olá, Guilherme! Gostaria de um orçamento de marmoraria.'},financeiro:{phone:'5566999801101',message:'Olá, Tamiris! Gostaria de falar com o setor financeiro.'}};
function wa(sector,message){return 'https://wa.me/'+contacts[sector].phone+'?text='+encodeURIComponent(message||contacts[sector].message)}
$$('[data-contact]').forEach(a=>a.href=wa(a.dataset.contact));
let contactDialog=$('#contact-dialog'),photoDialog=$('#photo-dialog');
$$('.contact-open').forEach(b=>b.addEventListener('click',()=>contactDialog.showModal()));
$$('dialog').forEach(d=>{ $('.close-dialog',d).addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()})});
const menu=$('.menu-toggle'),nav=$('.nav nav');menu.addEventListener('click',()=>{let active=nav.classList.toggle('open');menu.setAttribute('aria-expanded',active);menu.setAttribute('aria-label',active?'Fechar menu':'Abrir menu')});$$('.nav nav a').forEach(a=>a.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu')});
const gallery=$('#project-carousel'),track=$('.project-track',gallery),prev=$('#gallery-prev'),next=$('#gallery-next'),status=$('#gallery-status'),autoplay=$('#gallery-autoplay');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const originals=$$('.project',track);
let motion=null,frame=0,animationTarget=null,autoTimer=0,settleTimer=0,scrollFrame=0,period=0,step=0,loop=false,visible=false,focusWithin=false,lastWidth=0;
let manualUntil=0,nativeGesture=false;
autoplay.checked=!reduced.matches;
function cards(){return originals.filter(p=>!p.hidden)}
function moving(){return Boolean(motion||frame)}
function setPosition(x){gallery.scrollLeft=x}
function cancelAnimation(preserve=true){
 if(motion){
  const active=motion;motion=null;
  if(preserve){const transform=getComputedStyle(track).transform;if(transform!=='none')setPosition(gallery.scrollLeft-new DOMMatrixReadOnly(transform).m41)}
  active.cancel();
 }
 if(frame)cancelAnimationFrame(frame);
 frame=0;animationTarget=null;gallery.classList.remove('is-sliding')
}
function stopAuto(){clearTimeout(autoTimer);autoTimer=0}
function wrapPosition(){
 if(!loop||moving()||!period)return;
 const x=gallery.scrollLeft;
 if(x<period-1||x>=2*period-1)setPosition(period+((x-period)%period+period)%period)
}
function updateGallery(){
 const list=cards(),rect=gallery.getBoundingClientRect();
 const indexes=[...new Set($$('.project:not([hidden])',track).filter(p=>{const r=p.getBoundingClientRect();return r.right>rect.left+12&&r.left<rect.right-12}).map(p=>Number(p.dataset.galleryIndex)+1))];
 const contiguous=indexes.length>1&&indexes.every((n,i)=>i===0||n===indexes[i-1]+1);
 const text=indexes.length?(contiguous?indexes[0]+'–'+indexes.at(-1):indexes.join(', '))+' de '+list.length+' projetos':(list.length?'1 de '+list.length+' projetos':'Nenhum projeto');
 if(status.textContent!==text)status.textContent=text;
 prev.disabled=!loop&&gallery.scrollLeft<3;next.disabled=!loop&&gallery.scrollLeft+gallery.clientWidth>=gallery.scrollWidth-3;
 autoplay.closest('label').hidden=!loop;
}
function scheduleAuto(){
 stopAuto();
 if(!loop||!visible||!autoplay.checked||focusWithin||photoDialog.open||document.hidden||moving())return;
 autoTimer=setTimeout(()=>{autoTimer=0;shiftGallery(1,true)},Math.max(3400,manualUntil-Date.now()))
}
function cloneCard(el){
 // Only the original buttons participate in keyboard and screen-reader navigation.
 const copy=document.createElement('div');copy.className=el.className;
 for(const [key,value] of Object.entries(el.dataset))copy.dataset[key]=value;
 copy.dataset.clone='true';copy.setAttribute('aria-hidden','true');copy.innerHTML=el.innerHTML;
 const img=copy.querySelector('img');if(img){img.loading='eager';img.alt=''}
 return copy;
}
function rebuild(reset=false){
 if(!gallery.clientWidth)return;
 stopAuto();cancelAnimation();nativeGesture=false;clearTimeout(settleTimer);
 const current=loop&&step?Math.round((gallery.scrollLeft-period)/step):Math.round(gallery.scrollLeft/(step||1));
 $$('[data-clone]',track).forEach(el=>el.remove());
 const list=cards();list.forEach((el,i)=>el.dataset.galleryIndex=i);
 setPosition(0);
 step=list.length?list[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap):0;
 loop=list.length>1&&gallery.scrollWidth-gallery.clientWidth>3;period=loop?step*list.length:0;
 if(loop){const before=document.createDocumentFragment(),after=document.createDocumentFragment();list.forEach(el=>{before.append(cloneCard(el));after.append(cloneCard(el))});track.prepend(before);track.append(after)}
 const index=reset?0:((current%Math.max(list.length,1))+list.length)%Math.max(list.length,1);
 setPosition((loop?period:0)+index*step);updateGallery();scheduleAuto()
}
function finishSlide(target){
 // Transfer the same visual offset from the compositor animation to the native scroller in one frame.
 setPosition(target);cancelAnimation(false);wrapPosition();updateGallery();scheduleAuto()
}
function shiftGallery(dir,automatic=false){
 if(!step)return;
 nativeGesture=false;stopAuto();clearTimeout(settleTimer);
 if(!automatic)manualUntil=Date.now()+11000;
 const base=animationTarget??gallery.scrollLeft;
 cancelAnimation();
 const max=gallery.scrollWidth-gallery.clientWidth;
 let target=loop?(Math.round((base-period)/step)+dir)*step+period:(Math.round(base/step)+dir)*step;
 target=Math.max(0,Math.min(max,target));
 const from=gallery.scrollLeft;
 if(Math.abs(target-from)<1){wrapPosition();scheduleAuto();return}
 if(reduced.matches){finishSlide(target);return}
 animationTarget=target;gallery.classList.add('is-sliding');
 const duration=automatic?1250:680;
 // Compositor-backed transform keeps the animation fluid on desktop even during other page activity.
 if(typeof track.animate==='function'){
  const active=track.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d('+(from-target)+'px,0,0)'}],{duration,easing:'cubic-bezier(.42,0,.58,1)',fill:'forwards'});
  motion=active;active.onfinish=()=>{if(motion===active)finishSlide(target)}
 }else{
  const start=performance.now();
  function animate(now){const t=Math.min(1,(now-start)/duration),ease=t*t*(3-2*t);setPosition(from+(target-from)*ease);if(t<1)frame=requestAnimationFrame(animate);else finishSlide(target)}
  frame=requestAnimationFrame(animate)
 }
}
function settleScroll(){
 if(moving())return;
 if(nativeGesture){nativeGesture=false;if(step){const start=loop?period:0;setPosition(Math.max(0,Math.min(gallery.scrollWidth-gallery.clientWidth,start+Math.round((gallery.scrollLeft-start)/step)*step)))}}
 wrapPosition();updateGallery();scheduleAuto()
}
function manualInteraction(){stopAuto();cancelAnimation();nativeGesture=true;manualUntil=Date.now()+11000;clearTimeout(settleTimer);settleTimer=setTimeout(settleScroll,230)}
gallery.addEventListener('pointerdown',manualInteraction,{passive:true});
gallery.addEventListener('touchstart',manualInteraction,{passive:true});
gallery.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)manualInteraction()},{passive:true});
const portfolio=$('#projetos');
portfolio.addEventListener('focusin',()=>{focusWithin=Boolean(document.activeElement?.matches(':focus-visible'));if(focusWithin){stopAuto();cancelAnimation();updateGallery()}});
portfolio.addEventListener('focusout',()=>requestAnimationFrame(()=>{focusWithin=portfolio.contains(document.activeElement)&&Boolean(document.activeElement?.matches(':focus-visible'));scheduleAuto()}));
prev.onclick=()=>shiftGallery(-1);next.onclick=()=>shiftGallery(1);
autoplay.onchange=()=>{if(!autoplay.checked){stopAuto();if(moving())finishSlide(animationTarget??gallery.scrollLeft)}else{manualUntil=0;focusWithin=false;scheduleAuto()}};
gallery.addEventListener('scroll',()=>{if(moving())return;if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;updateGallery()});clearTimeout(settleTimer);settleTimer=setTimeout(settleScroll,230)},{passive:true});
gallery.addEventListener('keydown',e=>{if(e.target!==gallery)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shiftGallery(e.key==='ArrowLeft'?-1:1)}});
if('ResizeObserver' in window)new ResizeObserver(()=>{const w=gallery.clientWidth;if(w&&Math.abs(w-lastWidth)>1){lastWidth=w;rebuild()}}).observe(gallery);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?scheduleAuto():stopAuto()},{threshold:.28}).observe(gallery);else visible=true;
document.addEventListener('visibilitychange',()=>document.hidden?stopAuto():scheduleAuto());
reduced.addEventListener('change',()=>{if(reduced.matches){autoplay.checked=false;stopAuto();if(moving())finishSlide(animationTarget??gallery.scrollLeft)}});
$$('[data-filter]').forEach(b=>b.onclick=()=>{$$('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});originals.forEach(p=>p.hidden=b.dataset.filter!=='all'&&p.dataset.category!==b.dataset.filter);manualUntil=Date.now()+11000;rebuild(true)});
gallery.addEventListener('click',e=>{const p=e.target.closest('.project');if(!p)return;stopAuto();cancelAnimation();$('#photo-large').src=p.dataset.image;$('#photo-large').alt=p.dataset.title;$('#photo-title').textContent=p.dataset.title;const source=$('#photo-source');source.hidden=!p.dataset.source;if(p.dataset.source)source.href=p.dataset.source;photoDialog.showModal()});
photoDialog.addEventListener('close',()=>{manualUntil=Date.now()+11000;scheduleAuto()});
lastWidth=gallery.clientWidth;rebuild(true);
$$('.material-contact').forEach(b=>b.onclick=()=>window.open(wa('marmoraria','Olá, Guilherme! Gostaria de consultar as opções de '+b.dataset.material+' para meu projeto.'),'_blank','noopener'));
const stoneNames={marble:'Mármore',granite:'Granito',quartzite:'Quartzito',compact:'Lâmina ultracompacta'},woodNames={oak:'Carvalho',walnut:'Nogueira',sand:'Areia',offwhite:'Off-white'};
window.rochaSelection={stone:'quartzite',wood:'oak'};
for(const type of ['stone','wood']){$$('[data-'+type+']').forEach(b=>b.onclick=()=>{const value=b.dataset[type];window.rochaSelection[type]=value;$$('[data-'+type+']').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});window.dispatchEvent(new CustomEvent('rocha-material',{detail:{type,value}}))})}
$('#studio-contact').onclick=()=>{const s=window.rochaSelection,msg='Olá! Explorei a cozinha 3D da Rocha e gostaria de orçamento para a combinação: '+stoneNames[s.stone]+' e marcenaria em acabamento '+woodNames[s.wood]+'.';$$('.dialog-links a').forEach(a=>a.href=wa(a.dataset.contact,a.dataset.contact==='financeiro'?undefined:msg));contactDialog.showModal()};contactDialog.addEventListener('close',()=>$$('.dialog-links a').forEach(a=>a.href=wa(a.dataset.contact)));
$('#year').textContent=new Date().getFullYear();
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target)}}),{rootMargin:'0px 0px -35px',threshold:.08});$$('.section-head,.solution,.material-grid,.about>div,.process,.faq-list,.contact-grid,.locations').forEach(e=>{e.classList.add('reveal');observer.observe(e)})}
