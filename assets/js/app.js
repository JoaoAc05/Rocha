const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const contacts={moveis:{phone:'5566996261453',message:'Olá, Luiz! Gostaria de um orçamento de móveis planejados.'},marmoraria:{phone:'5566999346010',message:'Olá, Guilherme! Gostaria de um orçamento de marmoraria.'},financeiro:{phone:'5566999801101',message:'Olá, Tamiris! Gostaria de falar com o setor financeiro.'}};
function wa(sector,message){return 'https://wa.me/'+contacts[sector].phone+'?text='+encodeURIComponent(message||contacts[sector].message)}
$$('[data-contact]').forEach(a=>a.href=wa(a.dataset.contact));
let contactDialog=$('#contact-dialog'),photoDialog=$('#photo-dialog');
$$('.contact-open').forEach(b=>b.addEventListener('click',()=>contactDialog.showModal()));
$$('dialog').forEach(d=>{ $('.close-dialog',d).addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()})});
const menu=$('.menu-toggle'),nav=$('.nav nav');menu.addEventListener('click',()=>{let active=nav.classList.toggle('open');menu.setAttribute('aria-expanded',active);menu.setAttribute('aria-label',active?'Fechar menu':'Abrir menu')});$$('.nav nav a').forEach(a=>a.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu')});
const gallery=$('#project-carousel'),prev=$('#gallery-prev'),next=$('#gallery-next'),status=$('#gallery-status'),pause=$('#gallery-pause');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const originals=$$('.project',gallery);
let frame=0,animationTarget=null,autoTimer=0,settleTimer=0,scrollFrame=0,period=0,step=0,loop=false,visible=false,userPaused=reduced.matches,hovered=false,focusWithin=false,lastWidth=0;
let manualUntil=0,nativeGesture=false;
function cards(){return originals.filter(p=>!p.hidden)}
function cancelAnimation(){if(frame)cancelAnimationFrame(frame);frame=0;animationTarget=null;gallery.classList.remove('is-sliding')}
function stopAuto(){clearTimeout(autoTimer);autoTimer=0}
function setPosition(x){gallery.classList.add('is-sliding');gallery.scrollLeft=x;gallery.classList.remove('is-sliding')}
function wrapPosition(){
 if(!loop||frame||!period)return;
 let x=gallery.scrollLeft;
 if(x<period-1||x>=2*period-1){x=period+((x-period)%period+period)%period;setPosition(x)}
}
function updateGallery(){
 const list=cards(),rect=gallery.getBoundingClientRect();
 const shown=$$('.project:not([hidden])',gallery).filter(p=>{const r=p.getBoundingClientRect();return r.right>rect.left+12&&r.left<rect.right-12})
 const indexes=[...new Set(shown.map(p=>Number(p.dataset.galleryIndex)+1))];
 const positions=indexes.length?indexes.join(', '):'';
 const contiguous=indexes.length>1&&indexes.every((n,i)=>i===0||n===indexes[i-1]+1);
 const text=indexes.length?(contiguous?indexes[0]+'–'+indexes.at(-1):positions)+' de '+list.length+' projetos':(list.length?'1 de '+list.length+' projetos':'Nenhum projeto');
 if(status.textContent!==text)status.textContent=text;
 prev.disabled=!loop&&gallery.scrollLeft<3;next.disabled=!loop&&gallery.scrollLeft+gallery.clientWidth>=gallery.scrollWidth-3;
 pause.hidden=!loop;
}
function scheduleAuto(){
 stopAuto();
 if(!loop||!visible||userPaused||hovered||focusWithin||photoDialog.open||document.hidden||frame)return;
 const delay=Math.max(3400,manualUntil-Date.now());
 autoTimer=setTimeout(()=>{autoTimer=0;shiftGallery(1,true)},delay);
}
function updatePause(){
 pause.setAttribute('aria-pressed',String(userPaused));pause.setAttribute('aria-label',userPaused?'Iniciar apresentação automática':'Pausar apresentação automática');
 pause.title=userPaused?'Iniciar apresentação automática':'Pausar apresentação automática';
 pause.classList.toggle('paused',userPaused);
}
function cloneCard(el){
 const copy=el.cloneNode(true);copy.dataset.clone='true';copy.setAttribute('aria-hidden','true');copy.tabIndex=-1;
 const img=copy.querySelector('img');if(img)img.loading='eager';
 return copy;
}
function rebuild(reset=false){
 if(!gallery.clientWidth)return;
 const current=loop&&step?Math.round((gallery.scrollLeft-period)/step):Math.round(gallery.scrollLeft/(step||1));
 stopAuto();cancelAnimation();nativeGesture=false;clearTimeout(settleTimer);
 $$('[data-clone]',gallery).forEach(el=>el.remove());
 const list=cards();list.forEach((el,i)=>el.dataset.galleryIndex=i);
 gallery.scrollLeft=0;
 step=list.length?list[0].getBoundingClientRect().width+parseFloat(getComputedStyle(gallery).columnGap):0;
 loop=list.length>1&&gallery.scrollWidth-gallery.clientWidth>3;
 period=loop?step*list.length:0;
 if(loop){const before=document.createDocumentFragment(),after=document.createDocumentFragment();list.forEach(el=>{before.append(cloneCard(el));after.append(cloneCard(el))});gallery.prepend(before);gallery.append(after);}
 const index=reset?0:((current%Math.max(list.length,1))+list.length)%Math.max(list.length,1);
 setPosition((loop?period:0)+index*step);
 updateGallery();scheduleAuto();
}
function shiftGallery(dir,automatic=false){
 if(!step)return;
 nativeGesture=false;stopAuto();
 if(!automatic)manualUntil=Date.now()+11000;
 const base=animationTarget??gallery.scrollLeft;
 let target;
 if(loop){target=(Math.round((base-period)/step)+dir)*step+period;}
 else target=Math.max(0,Math.min(gallery.scrollWidth-gallery.clientWidth,(Math.round(base/step)+dir)*step));
 target=Math.max(0,Math.min(gallery.scrollWidth-gallery.clientWidth,target));
 cancelAnimation();
 if(Math.abs(target-gallery.scrollLeft)<1){wrapPosition();scheduleAuto();return}
 if(reduced.matches){setPosition(target);wrapPosition();updateGallery();scheduleAuto();return}
 animationTarget=target;gallery.classList.add('is-sliding');
 const from=gallery.scrollLeft,start=performance.now(),duration=automatic?1250:680;
 function animate(now){
  const t=Math.min(1,(now-start)/duration),ease=t*t*(3-2*t);
  gallery.scrollLeft=from+(target-from)*ease;
  if(t<1)frame=requestAnimationFrame(animate);
  else{gallery.scrollLeft=target;cancelAnimation();wrapPosition();updateGallery();scheduleAuto()}
 }
 frame=requestAnimationFrame(animate);
}
function settleScroll(){if(nativeGesture){nativeGesture=false;if(step){const start=loop?period:0;setPosition(Math.max(0,Math.min(gallery.scrollWidth-gallery.clientWidth,start+Math.round((gallery.scrollLeft-start)/step)*step)))}}wrapPosition();updateGallery();scheduleAuto()}
function manualInteraction(){stopAuto();cancelAnimation();nativeGesture=true;manualUntil=Date.now()+11000;clearTimeout(settleTimer);settleTimer=setTimeout(settleScroll,200)}
for(const event of ['pointerdown','touchstart','wheel'])gallery.addEventListener(event,manualInteraction,{passive:true});
gallery.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;stopAuto()}});
gallery.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovered=false;scheduleAuto()}});
const portfolio=$('#projetos');
portfolio.addEventListener('focusin',()=>{focusWithin=Boolean(document.activeElement?.matches(':focus-visible'));if(focusWithin)stopAuto()});
portfolio.addEventListener('focusout',()=>requestAnimationFrame(()=>{focusWithin=portfolio.contains(document.activeElement)&&Boolean(document.activeElement?.matches(':focus-visible'));scheduleAuto()}));
prev.onclick=()=>shiftGallery(-1);next.onclick=()=>shiftGallery(1);
pause.onclick=()=>{userPaused=!userPaused;updatePause();if(userPaused)stopAuto();else{manualUntil=0;focusWithin=false;scheduleAuto()}};
gallery.addEventListener('scroll',()=>{
 if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;updateGallery()});
 if(!frame){clearTimeout(settleTimer);settleTimer=setTimeout(settleScroll,200)}
},{passive:true});
gallery.addEventListener('keydown',e=>{if(e.target!==gallery)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shiftGallery(e.key==='ArrowLeft'?-1:1)}});
if('ResizeObserver' in window)new ResizeObserver(()=>{const w=gallery.clientWidth;if(w&&Math.abs(w-lastWidth)>1){lastWidth=w;rebuild()}}).observe(gallery);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?scheduleAuto():stopAuto()},{threshold:.28}).observe(gallery);else visible=true;
document.addEventListener('visibilitychange',()=>document.hidden?stopAuto():scheduleAuto());
reduced.addEventListener('change',()=>{if(reduced.matches){userPaused=true;cancelAnimation();stopAuto();updatePause()}});
$$('[data-filter]').forEach(b=>b.onclick=()=>{$$('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});originals.forEach(p=>p.hidden=b.dataset.filter!=='all'&&p.dataset.category!==b.dataset.filter);manualUntil=Date.now()+11000;rebuild(true)});
gallery.addEventListener('click',e=>{const p=e.target.closest('.project');if(!p)return;stopAuto();cancelAnimation();$('#photo-large').src=p.dataset.image;$('#photo-large').alt=p.dataset.title;$('#photo-title').textContent=p.dataset.title;const source=$('#photo-source');source.hidden=!p.dataset.source;if(p.dataset.source)source.href=p.dataset.source;photoDialog.showModal()});
photoDialog.addEventListener('close',()=>{manualUntil=Date.now()+11000;scheduleAuto()});
updatePause();lastWidth=gallery.clientWidth;rebuild(true);
$$('.material-contact').forEach(b=>b.onclick=()=>window.open(wa('marmoraria','Olá, Guilherme! Gostaria de consultar as opções de '+b.dataset.material+' para meu projeto.'),'_blank','noopener'));
const stoneNames={marble:'Mármore',granite:'Granito',quartzite:'Quartzito',compact:'Lâmina ultracompacta'},woodNames={oak:'Carvalho',walnut:'Nogueira',sand:'Areia',offwhite:'Off-white'};
window.rochaSelection={stone:'quartzite',wood:'oak'};
for(const type of ['stone','wood']){$$('[data-'+type+']').forEach(b=>b.onclick=()=>{const value=b.dataset[type];window.rochaSelection[type]=value;$$('[data-'+type+']').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});window.dispatchEvent(new CustomEvent('rocha-material',{detail:{type,value}}))})}
$('#studio-contact').onclick=()=>{const s=window.rochaSelection,msg='Olá! Explorei a cozinha 3D da Rocha e gostaria de orçamento para a combinação: '+stoneNames[s.stone]+' e marcenaria em acabamento '+woodNames[s.wood]+'.';$$('.dialog-links a').forEach(a=>a.href=wa(a.dataset.contact,a.dataset.contact==='financeiro'?undefined:msg));contactDialog.showModal()};contactDialog.addEventListener('close',()=>$$('.dialog-links a').forEach(a=>a.href=wa(a.dataset.contact)));
$('#year').textContent=new Date().getFullYear();
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target)}}),{rootMargin:'0px 0px -35px',threshold:.08});$$('.section-head,.solution,.material-grid,.about>div,.process,.faq-list,.contact-grid,.locations').forEach(e=>{e.classList.add('reveal');observer.observe(e)})}
