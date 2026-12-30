'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const pad = number => String(number).padStart(2, '0');
const imageURL = file => 'assets/images/' + file;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hero = $('#home'), menu = $('.menu'), masthead = $('.masthead'), viewer = $('#viewer');
const photoEntries=yunle.diary.filter(entry=>entry.photo);
if(!photoEntries.length){
  $('#life').remove();
  $('#navigation a[href="#life"]').remove();
  // Keep old links to the night ride working after moving it to After school.
  $('#activities .container').id='life';
}
const navLinks = $$('#navigation a');
const sections = navLinks.map(a => $(a.hash));
const chapters = $$('.chapter');
chapters.forEach((section,i)=>{
  $('.section-index span',section).textContent=pad(i+1)+' / '+pad(chapters.length);
});
const activeWork = yunle.projects[0];
let slide = 0, viewing = null, frame = 0;
function element(type, className, text) {
  const item = document.createElement(type);
  if (className) item.className = className;
  if (text) item.textContent = text;
  return item;
}
function thumbnail(file, title) {
  const img = element('img');
  img.alt=title;
  img.loading='lazy';
  img.src=imageURL(file);
  return img;
}
function icon(name, cls='') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#'+name);
  svg.setAttribute('class',cls);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}

// Cover controls
yunle.cover.forEach(({index},i) => {
  const slideEl = element('div','slide');
  const img=element('img');
  img.alt='';
  img.fetchPriority = i ? 'low' : 'high';
  img.src = imageURL(activeWork.images[index][0]);
  slideEl.append(img);
  $('.photos').append(slideEl);
});
const slides = $$('.slide');
$('.total').textContent=pad(slides.length);
function changeSlide(target) {
  slide=(target+slides.length)%slides.length;
  slides.forEach((it,i)=>it.classList.toggle('active', i===slide));
  $('.current').textContent=pad(slide+1);
  $('.track i').style.width=(slide+1)/slides.length*100+'%';
  const caption = yunle.cover[slide].caption;
  $('.feature-label span').textContent=caption;
  $('.feature-label').setAttribute('aria-label','View Feedback, '+caption);
}
$$('[data-slide]').forEach(btn=>btn.addEventListener('click',()=>changeSlide(slide+Number(btn.dataset.slide))));
$('.feature-label').addEventListener('click',()=>showViewer(activeWork,yunle.cover[slide].index));

function profile() {
  const {portrait,paragraphs}=yunle.profile;
  if(portrait) $('.portrait').append(thumbnail(portrait,'Yunle Li'));
  else $('.portrait').append(element('div','blank-print'));
  $('#profile-text').replaceChildren(...paragraphs.map(text=>element('p','',text)));
  const anne=yunle.projects.find(project=>project.id==='anne');
  if(anne){
    const meet=element('button','meet micro','Say hi to '+anne.title);
    meet.setAttribute('aria-haspopup','dialog');
    meet.append(icon('arrow','diagonal'));
    meet.addEventListener('click',()=>showViewer(anne));
    $('#profile-text').append(meet);
  }
}

function projects() {
  $('.projects').replaceChildren(...yunle.projects.map(project=>{
    const item=element('button','project reveal');
    item.setAttribute('aria-haspopup','dialog');
    const photo=element('span','work-image');
    if(project.diagrams) photo.classList.add('model-thumb',project.id);
    photo.append(thumbnail(...(project.images || project.diagrams)[0]));
    const meta=element('span','work-meta micro',project.category);
    const name=element('span','work-name',project.title);
    name.append(icon('arrow','diagonal'));
    item.append(photo,meta,name,element('span','work-teaser',project.teaser));
    item.addEventListener('click',()=>showViewer(project));
    return item;
  }));
}

// Empty spaces belong to the working layout only. The viewer skips them.
function afterSchool(){
  const showSlots=$('#activities').hasAttribute('data-show-slots');
  $('.ride-caption p').textContent=yunle.rideIntro;
  function album(root,entries){
    const photos=entries.filter(entry=>entry.photo);
    const strip=$('.photo-strip',root);
    strip.replaceChildren();
    const lead=$('.ride-lead',root);
    const title=$('h2',root).textContent;
    for(const entry of entries){
      if(!entry.photo && !showSlots)continue;
      const item=element(entry.photo?'button':'div',entry.photo?'snapshot':'photo-slot');
      const caption=element('span','photo-label',entry.title);
      if(entry.photo){
        item.setAttribute('aria-haspopup','dialog');
        item.append(thumbnail(entry.photo,entry.alt||entry.title));
        caption.append(icon('arrow','diagonal'));
        item.addEventListener('click',()=>showViewer(null,photos.indexOf(entry),photos,title));
      }else{
        const placeholder=element('span','slot-frame micro','Photo to add');
        placeholder.prepend(icon('photo'));
        item.append(placeholder);
      }
      item.append(caption);
      if(entry.summary)item.append(element('span','notebook-summary',entry.summary));
      (lead && !lead.childElementCount ? lead : strip).append(item);
    }
    strip.hidden=!strip.childElementCount;
    root.hidden=strip.hidden && !lead?.childElementCount;
  }
  album($('.rides'),yunle.rides);
  const robot=$('.robotics');
  const tabs=$$('.notebook-tabs button',robot);
  tabs.forEach((tab,index)=>tab.addEventListener('click',()=>{
    tabs.forEach(button=>button.setAttribute('aria-pressed',String(button===tab)));
    album(robot,index===0 ? yunle.robotics : yunle.drawings);
  }));
  album(robot,yunle.robotics);
}
function diary(){
  if(!photoEntries.length)return;
  $('.life-header p').textContent=yunle.lifeIntro;
  $('.album').classList.toggle('single',photoEntries.length===1);
  $('.prints').replaceChildren(...photoEntries.map((entry,index)=>{
    const print=element('button','print');
    print.setAttribute('aria-haspopup','dialog');
    const caption=element('span','',entry.title);
    caption.append(icon('arrow','diagonal'));
    print.append(thumbnail(entry.photo,entry.alt||entry.title),caption);
    print.addEventListener('click',()=>showViewer(null,index));
    return print;
  }));
}

// Both views use the original sheets. The same index identifies a part on each sheet.
function projectViews(project){
  const inspector=$('.inspector');
  const picker=element('div','view-picker');
  picker.setAttribute('role','group');
  picker.setAttribute('aria-label','Project views');
  const stage=element('div','view-stage');
  const plate=element('div','plate');
  const image=element('img');
  image.draggable=false;
  plate.append(image);
  stage.append(plate);
  const note=element('div','detail-note');
  const copy=element('div');
  copy.setAttribute('aria-live','polite');
  copy.setAttribute('aria-atomic','true');
  const tools=element('div','zoom-tools');
  let selected=-1, zoom=1, dx=0, dy=0, showPins=true;
  const limit=(value,min,max)=>Math.max(min,Math.min(value,max));
  function control(label,content,action){
    const button=element('button');
    button.setAttribute('aria-label',label);
    button.title=label;
    button.append(content);
    button.addEventListener('click',action);
    return button;
  }
  inspector.replaceChildren();
  const model=project.id==='exhale'?exhaleModel:project.id==='anne'?anneModel:null;
  const motion=model && modelView.mount(inspector,model);
  const labels=['Model','Parts'];
  if(motion)labels.push(model.lamp?'Bloom':'Motion');
  const tabs=labels.map((label,index)=>{
    const tab=control(label,label,()=>{
      frame=index;
      tabs.forEach((it,i)=>it.setAttribute('aria-pressed',String(frame===i)));
      const interactive=frame===2;
      stage.hidden=note.hidden=tools.hidden=interactive;
      if(motion)motion(interactive);
      if(interactive)return;
      const [file,alt]=project.diagrams[frame];
      image.src=imageURL(file);
      image.alt=alt;
      focusPart(selected,false);
    });
    tab.className='micro';
    return tab;
  });
  picker.append(...tabs);
  const minus=control('Zoom out','−',()=>magnify(zoom/1.4));
  const plus=control('Zoom in','+',()=>magnify(zoom*1.4));
  const reset=control('Reset view','Reset',()=>focusPart(-1));
  tools.append(minus,plus,reset);
  const pins=project.details.map(({label},i)=>{
    const pin=control('Explore '+label,String(i+1),()=>focusPart(i));
    pin.className='part-pin';
    stage.append(pin);
    return pin;
  });
  const pinSwitch=control('Show part numbers',icon('eye'),()=>{
    showPins=!showPins;
    pinSwitch.setAttribute('aria-pressed',String(showPins));
    pinSwitch.title=showPins?'Hide numbers':'Show numbers';
    layout();
  });
  pinSwitch.className='pin-switch';
  pinSwitch.setAttribute('aria-pressed','true');
  pinSwitch.title='Hide numbers';
  stage.append(pinSwitch);
  const step=n=>focusPart(selected===-1 ? (n>0 ? 0 : pins.length-1) : (selected+n+pins.length)%pins.length);
  note.append(control('Previous detail',icon('arrow','back'),()=>step(-1)),copy,
    control('Next detail',icon('arrow'),()=>step(1)));
  inspector.prepend(picker,tools,stage,note);

  function layout(animate=false,center=false){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(stage.hidden || !w || !h) return;
    const [left,top,right,bottom]=project.bounds[frame];
    const fit=Math.min((w-48)/(right-left),(h-36)/(bottom-top));
    const scale=fit*zoom;
    if(center && selected!==-1){
      const [px,py]=project.details[selected].points[frame];
      dx=((left+right)/2-px)*scale;
      dy=((top+bottom)/2-py)*scale;
    }
    const maxX=(right-left)*scale/2, maxY=(bottom-top)*scale/2;
    dx=limit(dx,-maxX,maxX);
    dy=limit(dy,-maxY,maxY);
    const x=w/2-(left+right)*scale/2+dx, y=h/2-(top+bottom)*scale/2+dy;
    stage.classList.toggle('move',animate);
    stage.classList.toggle('enlarged',zoom>1);
    image.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    pins.forEach((pin,i)=>{
      const [px,py]=project.details[i].points[frame];
      pin.style.left=x+px*scale+'px';
      pin.style.top=y+py*scale+'px';
      pin.hidden=zoom>1 || !showPins;
    });
    pinSwitch.hidden=zoom>1;
    minus.disabled=zoom<=1;
    plus.disabled=zoom>=3.5;
  }
  function focusPart(index,animate=true){
    selected=index;
    const part=project.details[index];
    dx=dy=0;
    zoom=part ? (frame===1 ? 2.55 : 2) : 1;
    copy.replaceChildren(
      element('strong','micro',part ? pad(index+1)+'  /  '+part.label : 'Follow the movement'),
      element('p','',part ? part.note : 'Pick a number, then switch between Model and Parts to find the same piece.')
    );
    const fromPin=document.activeElement.classList.contains('part-pin');
    layout(animate,true);
    if(fromPin) reset.focus({preventScroll:true});
  }
  function magnify(value,x=0,y=0){
    const next=limit(value,1,3.5);
    if(next<=1.001) return focusPart(-1);
    dx=x+(dx-x)*next/zoom;
    dy=y+(dy-y)*next/zoom;
    zoom=next;
    layout();
  }
  // Drag or pinch the sheet itself. Only the camera moves.
  const pointers=new Map();
  const distance=()=>{
    const [a,b]=pointers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  };
  stage.addEventListener('pointerdown',e=>{
    if(e.target.closest('button')||e.button!==0) return;
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  });
  stage.addEventListener('pointermove',e=>{
    const old=pointers.get(e.pointerId);
    if(!old) return;
    const span=pointers.size===2 ? distance() : 0;
    pointers.set(e.pointerId,e);
    if(span>1) magnify(zoom*distance()/span);
    else if(zoom>1){
      dx+=e.clientX-old.clientX;
      dy+=e.clientY-old.clientY;
      layout();
    }
  });
  stage.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
  stage.addEventListener('dblclick',e=>{
    if(e.target.closest('button')) return;
    const rect=stage.getBoundingClientRect();
    magnify(zoom>1?1:2,e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
  });
  const resize=new ResizeObserver(()=>layout(false,true));
  resize.observe(stage);
  viewer.addEventListener('close',()=>resize.disconnect(),{once:true});
  return !!motion;
}

// Native dialog handles focus trapping and Escape. Arrow keys and swipes change photographs.
let galleryEntries=photoEntries, galleryTitle='My life';
function showViewer(project, start=0, photos=photoEntries, title='My life') {
  viewing=project;
  galleryEntries=photos;
  galleryTitle=title;
  viewer.classList.toggle('photo-view',!project);
  viewer.classList.toggle('notebook-view',!project && photos.some(entry=>entry.summary));
  const model=!!project?.diagrams;
  $('.inspector').hidden=!model;
  $('.full-image').hidden=model;
  $('.image-tools').hidden=model || (project?.images || photos).length<2;
  if(model){
    const hasMotion=projectViews(project);
    if(hasMotion && start===0) start=2;
  }
  else $('.inspector').replaceChildren();
  changeFrame(start);
  $('.cursor').classList.remove('visible');
  viewer.showModal();
  $('.viewer-inner').scrollTop=0;
}
function changeFrame(target) {
  const views=$$('.view-picker button');
  const n=views.length || (viewing ? viewing.images.length : galleryEntries.length);
  frame=(target+n)%n;
  if(views.length)views[frame].click();
  const entry=viewing || galleryEntries[frame];
  const img=$('.full-image');
  if(!img.hidden){
    const [file,alt]=viewing ? entry.images[frame] : [entry.photo,entry.alt||entry.title];
    img.src=imageURL(file);
    img.alt=alt;
    $('.image-tools span').textContent=pad(frame+1)+' / '+pad(n);
  }
  $('.viewer-type').textContent=viewing ? entry.category : galleryTitle;
  $('#viewer-title').textContent=entry.title;
  const body=$('.viewer-body');
  body.replaceChildren(...(viewing?entry.paragraphs:[entry.note]).map(p=>element('p','',p)));
  if(entry.materials) body.append(element('p','materials',entry.materials));
  if(entry.credit) body.append(element('p','materials',entry.credit));
}
$$('[data-view]').forEach(btn=>btn.addEventListener('click',()=>changeFrame(frame + Number(btn.dataset.view))));
$('.dismiss').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',e=>{ if(e.target===viewer) viewer.close(); });
function swipe(region,step) {
  let x,y;
  region.addEventListener('touchstart',e=>{
    x=e.touches[0].clientX; y=e.touches[0].clientY;
  },{passive:true});
  region.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(Math.abs(dx)>56 && Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0 ? 1 : -1);
  },{passive:true});
}
swipe(hero,n=>changeSlide(slide+n));
swipe($('.viewer-image'),n=>{ if(!viewing?.diagrams) changeFrame(frame+n); });

function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  masthead.classList.toggle('expanded',open);
  document.body.classList.toggle('lock',open);
}
menu.addEventListener('click',()=>{
  const opening=menu.getAttribute('aria-expanded')!=='true';
  setMenu(opening);
  if(opening)navLinks[0].focus({preventScroll:true});
});
$$('.masthead a').forEach(a=>a.addEventListener('click',()=>{
  setMenu(false);
}));
masthead.addEventListener('focusout',e=>{if(e.relatedTarget && !masthead.contains(e.relatedTarget)) setMenu(false);});
matchMedia('(max-width:900px)').addEventListener('change',()=>setMenu(false));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && masthead.classList.contains('expanded')){setMenu(false);menu.focus();}
  if(e.target.matches('input[type=range]') || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key))return;
  const n=e.key==='ArrowRight' ? 1 : -1;
  if(viewer.open) changeFrame(frame+n);
  else if(!masthead.classList.contains('expanded') && window.scrollY < hero.offsetHeight*.55) changeSlide(slide+n);
});
const reveal = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('shown');
    reveal.unobserve(entry.target);
  }
},{rootMargin:'0px 0px -5% 0px'});
$('.subtitle').textContent=yunle.introduction;
changeSlide(0);
profile();
function feedbackStudy(){
  const controls=$('.study-controls');
  const image=$('.study-image img');
  const buttons=yunle.feedbackDetails.map(detail=>{
    const button=element('button','',detail.label);
    button.addEventListener('click',()=>{
      for(const other of controls.children)other.setAttribute('aria-pressed',String(other===button));
      image.src=imageURL(detail.photo);
      image.alt=detail.alt;
      $('.study-note').textContent=detail.note;
    });
    return button;
  });
  controls.append(...buttons);
  buttons[0].click();
}
feedbackStudy();
$('.see-whole').addEventListener('click',()=>showViewer(activeWork));

function workbench(){
  const host=$('.bench-stage');
  const buttons=$$('.bench-tabs button');
  const models=[
    {
      id:'anne', model:anneModel,
      question:'When does a nod look sleepy?',
      note:'Move the slider through one turn, first quickly and then very slowly. The head travels the same distance both times. I love how much the timing changes the greeting.',
      detail:'Switch to the rear view and watch the tail. Two cams share one shaft, a quarter turn apart.'
    },
    {
      id:'exhale', model:exhaleModel,
      question:'How far does a petal travel?',
      note:'Watch the tip of one petal as you pull the orange ring down. Your hand moves in a straight line. The tip sweeps out a much wider arc.',
      detail:'Six short arms connect the ring to six hinges. Rotate the lamp to see the arms tucked under the petals.'
    }
  ];
  let selected=0, visible=false;
  function display(){
    const item=models[selected];
    if(!visible || viewer.open){
      item.activate?.(false);
      return;
    }
    if(!item.activate){
      // Give the inline model its own canvas so opening the dialog never moves it.
      const activate=modelView.mount(host,{...item.model},true);
      if(activate)item.activate=activate;
      else{
        const fallback=element('button','work-image model-thumb '+item.id);
        fallback.append(thumbnail(...item.project.diagrams[0]));
        fallback.addEventListener('click',()=>showViewer(item.project));
        host.append(fallback);
        item.activate=active=>{fallback.hidden=!active;};
      }
    }
    item.activate(true);
  }
  function choose(index){
    models[selected].activate?.(false);
    selected=index;
    const item=models[index];
    item.project=yunle.projects.find(project=>project.id===item.id);
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    $('.bench-notes').replaceChildren(element('h3','',item.question),element('p','',item.note),element('p','',item.detail));
    display();
  }
  buttons.forEach((button,index)=>button.addEventListener('click',()=>choose(index)));
  $('.bench-detail').addEventListener('click',()=>showViewer(models[selected].project,1));
  choose(0);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    display();
  }).observe(host);
  viewer.addEventListener('close',display);
  new MutationObserver(()=>{if(viewer.open)display();}).observe(viewer,{attributes:true,attributeFilter:['open']});
}
workbench();
afterSchool();
projects();
diary();
// A project link opens the same viewer as its card.
const requestedId=new URLSearchParams(location.search).get('project');
const initialWork=requestedId && yunle.projects.find(project=>project.id===requestedId);
if(initialWork) window.addEventListener('load',()=>{
  if(!viewer.open) showViewer(initialWork);
},{once:true});
$$('.reveal:not(.shown)').forEach(item=>reveal.observe(item));
function progress(){
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  const current=atEnd ? sections[sections.length-1] : sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.36).pop()||hero;
  navLinks.forEach(link=>{
    if(link.hash==='#'+current.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  masthead.classList.toggle('scrolled',scrollY>40);
  masthead.style.setProperty('--progress',Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight)));
}
let ticking=false;
window.addEventListener('scroll',()=>{
  if(!ticking) requestAnimationFrame(()=>{progress();ticking=false;});
  ticking=true;
},{passive:true});
window.addEventListener('resize',progress);
window.addEventListener('load',progress);
progress();

// A small trail of light follows the mouse. Keep touch and reduced-motion browsing still.
const cursor=$('.cursor');
const finePointer=matchMedia('(pointer:fine)');
let mouseX=-50,mouseY=-50,x=-50,y=-50,followFrame;
function follow() {
  x+=(mouseX-x)*.18;
  y+=(mouseY-y)*.18;
  cursor.style.transform='translate3d('+(x-12)+'px,'+(y-12)+'px,0)';
  followFrame=Math.abs(mouseX-x)+Math.abs(mouseY-y)>.3 ? requestAnimationFrame(follow) : 0;
}
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!finePointer.matches||reduced.matches||viewer.open)return;
  mouseX=e.clientX; mouseY=e.clientY;
  if(!cursor.classList.contains('visible')){ x=mouseX; y=mouseY; }
  cursor.classList.add('visible');
  cursor.classList.toggle('hot',!!e.target.closest('a,button'));
  if(!followFrame)followFrame=requestAnimationFrame(follow);
  if(scrollY<hero.offsetHeight){
    hero.style.setProperty('--px',((mouseX/innerWidth-.5)*13)+'px');
    hero.style.setProperty('--py',((mouseY/innerHeight-.5)*11)+'px');
  }
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>cursor.classList.remove('visible'));
const dust=$('#dust');
const ctx=dust.getContext('2d');
let dots=[],starsFrame=0,inView=true,lastPaint=0;
function draw(time=0){
  const w=dust.clientWidth,h=dust.clientHeight;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#ffdeeb';
  dots.forEach(({left,top,r,phase})=>{
    const f=time*.00042+phase;
    ctx.globalAlpha=(.39+.28*Math.sin(f))*(left>.58?.49:1);
    ctx.beginPath();
    ctx.arc(w*left+Math.sin(f*.8)*6,h*top+Math.cos(f)*8,r,0,2*Math.PI);
    ctx.fill();
  });
}
function moveDust(time){
  if(time-lastPaint>40){draw(time);lastPaint=time;}
  starsFrame=requestAnimationFrame(moveDust);
}
function refreshSky(){
  cancelAnimationFrame(starsFrame);
  const ratio=Math.min(window.devicePixelRatio,2);
  dust.width=dust.clientWidth*ratio; dust.height=dust.clientHeight*ratio;
  ctx.scale(ratio,ratio);
  let n=Math.min(180,Math.floor(dust.width*dust.height/ratio**2/7200));
  dots=Array.from({length:n},()=>({left:Math.random(),top:Math.random(),r:.32+Math.random()**3*1.12,phase:Math.random()*20}));
  draw();
  if(inView && !reduced.matches)starsFrame=requestAnimationFrame(moveDust);
}
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refreshSky();}).observe(hero);
new ResizeObserver(refreshSky).observe(hero);
reduced.addEventListener('change',refreshSky);

// Quiet, locally synthesized bell tones. Playback begins only on an explicit click.
const sound=$('.sound');
const AudioEngine=window.AudioContext||window.webkitAudioContext;
if(!AudioEngine) sound.hidden=true;
let audio,master,interval;
function chord(){
  const now=audio.currentTime;
  const intervals=[[146.83,220,329.63,440,554.37],[110,164.81,246.94,369.99,493.88],[98,146.83,220,293.66,369.99],[123.47,185,277.18,329.63,440]];
  const tones=intervals[Math.floor(now/8)%intervals.length];
  tones.forEach((hz,i)=>{
    const oscillator=audio.createOscillator(),volume=audio.createGain(),start=now+.65*i;
    oscillator.frequency.value=hz;
    volume.gain.setValueAtTime(0,start);
    volume.gain.linearRampToValueAtTime(.052/(i+1),start+(i<3?2:.1));
    volume.gain.exponentialRampToValueAtTime(.0001,start+9);
    oscillator.connect(volume).connect(master);
    oscillator.start(start);oscillator.stop(start+9.1);
  });
}
function stopMusic(){
  if(!audio)return;
  clearInterval(interval);
  master.gain.setTargetAtTime(0,audio.currentTime,.065);
  const old=audio;
  setTimeout(()=>old.close(),420);
  audio=null;
  sound.setAttribute('aria-pressed','false');
  $('span',sound).textContent='Sound off';
}
sound.addEventListener('click',async()=>{
  if(audio){stopMusic();return;}
  const session=new AudioEngine();
  audio=session;
  master=audio.createGain();
  master.connect(audio.destination);
  await session.resume();
  if(audio!==session)return;
  sound.setAttribute('aria-pressed','true');
  $('span',sound).textContent='Sound on';
  chord();
  interval=setInterval(chord,8000);
});
window.addEventListener('pagehide',stopMusic);
