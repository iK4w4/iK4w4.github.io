'use strict';
const $ = (s,root=document) => root.querySelector(s);
const all = (s,root=document) => Array.from(root.querySelectorAll(s));
const html = document.documentElement;
const store = {
  get(k){try{return localStorage.getItem('ik4w4-'+k)}catch{}},
  set(k,v){try{localStorage.setItem('ik4w4-'+k,v)}catch{}}
};
const base = document.body.dataset.base;
const local = location.protocol === 'file:';
const projects = all('.results a');
if(!local){
  for(const link of all('a[href*="index.html"]')) link.href=link.href.replace(/index\.html(?=#|$)/,'');
}
// Keep older links to the hash-based portfolio working.
function route(){
  const slug=location.hash.replace(/^#\/?/,'');
  const page=projects.find(a=>a.pathname.endsWith('/'+slug+(local?'/index.html':'/')));
  if(page && slug && page.pathname!==location.pathname){ location.replace(page.href); return }
  const section=slug.replace(/^mount-/,'').replace(/^packs$/,'minecraft');
  if(['apps','minecraft','follow','videos','top'].includes(section) && location.hash!=='#'+section){
    location.replace((base?(local?'../index.html':'../'):'')+'#'+section);
  }
  if(location.hash==='#/' && base) location.replace(local?'../index.html':'../');
}
route();
addEventListener('hashchange',route);
const menu=$('#menu'), burger=$('#hamburger');
function toggleMenu(open){
  burger.setAttribute('aria-expanded',String(open));
  menu.classList.toggle('open',open);
}
burger.onclick=()=>toggleMenu(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target)) toggleMenu(false)});
matchMedia('(max-width:920px)').addEventListener('change',()=>toggleMenu(false));
function theme(){
  const dark=html.dataset.theme==='dark';
  $('meta[name=theme-color]').content=dark?'#08080f':'#f6f5fc';
  $('#theme').title='Switch to '+(dark?'light':'dark')+' mode';
  $('#theme').setAttribute('aria-label',$('#theme').title);
}
theme();
$('#theme').onclick=()=>{
  html.dataset.theme=html.dataset.theme==='dark'?'light':'dark';
  store.set('theme',html.dataset.theme);
  theme();
};
const finder=$('#finder'), query=$('#query');
function search(){
  const words=query.value.toLowerCase().trim().split(/\s+/);
  for(const row of projects) row.hidden=!words.every(w=>row.dataset.keywords.includes(w));
  $('#empty').hidden=projects.some(a=>!a.hidden);
  $('.results').scrollTop=0;
}
function openSearch(){
  if($('dialog[open]'))return;
  toggleMenu(false);
  query.value='';search();
  finder.showModal();query.focus();
}
$('#search').onclick=openSearch;
query.oninput=search;
for(const dlg of all('dialog')){
  $('[data-close]',dlg).onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{
    const r=dlg.getBoundingClientRect();
    if(e.target===dlg && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close();
  });
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){toggleMenu(false);burger.focus()}
  if(finder.open){
    const shown=projects.filter(a=>!a.hidden);
    if(e.key==='Enter'&&e.target===query){e.preventDefault();shown[0]?.click()}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const idx=shown.indexOf(document.activeElement);
      const next=idx<0?(e.key==='ArrowDown'?0:shown.length-1):idx+(e.key==='ArrowDown'?1:-1);
      (shown[next]||query).focus();
    }
    return;
  }
  if((e.key==='/'&&!e.ctrlKey&&!e.metaKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){
    e.preventDefault();openSearch();
  }
});
let toastTimer;
for(const b of all('[data-copy]')) b.onclick=async()=>{
  const toast=$('#toast');
  try{await navigator.clipboard.writeText(b.dataset.copy);toast.textContent='Link copied'}
  catch{toast.textContent=b.dataset.copy}
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.textContent='',3200);
};
for(const b of all('.viewall')){
  const more=document.getElementById(b.getAttribute('aria-controls'));
  const key=more.id;
  const show=expanded=>{
    more.classList.toggle('show',expanded);
    b.setAttribute('aria-expanded',String(expanded));
    $('span',b).textContent=expanded?'Show less':'View all '+b.dataset.count;
  };
  show(Boolean(history.state?.[key]));
  b.onclick=()=>{
    const expand=!more.classList.contains('show');
    show(expand);
    history.replaceState({...history.state,[key]:expand},'');
    if(expand && more.getBoundingClientRect().top>innerHeight-70)more.scrollIntoView({block:'start'});
  };
}
const hero=$('.hero'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
html.classList.toggle('paused',store.get('motion')==='off');
if(hero){
  const motion=$('.motion'),scene=$('.scene'),sparks=$('.sparks');
  function motionLabel(){
    motion.title=html.classList.contains('paused')?'Play animations':'Pause animations';
    motion.setAttribute('aria-label',motion.title);
  }
  motionLabel();
  motion.onclick=()=>{
    const paused=html.classList.toggle('paused');
    store.set('motion',paused?'off':'on');
    motionLabel();
  };
  for(let i=0;i<26;i++){
    const spark=document.createElement('b');
    spark.style.cssText='top:'+(12+i*37%87)+'%;left:'+(i*79%100)+'%;--d:'+(5+i%6)+'s;--delay:-'+i*.73+'s;--r:'+(1+i%3*.55)+'px';
    sparks.append(spark);
  }
  const fine=matchMedia('(pointer:fine) and (min-width:741px)');
  let tick=0;
  hero.addEventListener('pointermove',e=>{
    if(!fine.matches||reduce.matches||html.classList.contains('paused')||tick)return;
    tick=requestAnimationFrame(()=>{
      scene.style.setProperty('--x',((e.clientX/innerWidth-.5)*14)+'px');
      scene.style.setProperty('--y',((e.clientY/innerHeight-.5)*10)+'px');
      tick=0;
    });
  },{passive:true});
  hero.onpointerleave=()=>{scene.style.removeProperty('--x');scene.style.removeProperty('--y')};
  if('IntersectionObserver' in window){
    const pause=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('offscreen',!e.isIntersecting)));
    pause.observe(hero);pause.observe($('.video'));
    const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('enter');reveal.unobserve(e.target)}
    }),{rootMargin:'0px 0px -5% 0px'});
    all('.grid:not(.more) .project,.video,.channels').forEach(item=>reveal.observe(item));
  }
  const sections=all('[data-nav]').map(a=>[a,document.getElementById(a.dataset.nav)]);
  let active='top',scrollTick=false;
  function update(){
    scrollTick=false;
    let current='top';
    for(const [a,target] of sections){
      if(target.getBoundingClientRect().top<=innerHeight*.32) current=a.dataset.nav;
    }
    if(scrollY+innerHeight>=html.scrollHeight-4){
      current=location.hash==='#videos'&&$('#videos').getBoundingClientRect().top>=0?'videos':'follow';
    }
    if(active!==current){
      active=current;
      for(const [a] of sections){
        if(a.dataset.nav===current) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      }
    }
  }
  update();
  addEventListener('hashchange',update);
  addEventListener('scroll',()=>{if(!scrollTick){scrollTick=true;requestAnimationFrame(update)}},{passive:true});
}
if($('.gallery')){
  const thumb=all('.thumbs button'),shot=$('#shot'),zoom=$('#lightbox'),large=$('#large');
  let index=0;
  function select(i){
    index=(i+thumb.length)%thumb.length;
    const source=$('img',thumb[index]);
    thumb.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)));
    shot.src=source.src;shot.alt=source.alt;
    $('#caption').textContent=source.alt;
    if(zoom.open){
      large.src=source.src;large.alt=source.alt;
      $('.row span',zoom).textContent=(index+1)+' / '+thumb.length;
    }
  }
  $('[data-open]').onclick=()=>{zoom.showModal();select(index)};
  thumb.forEach((b,i)=>b.onclick=()=>select(i));
  all('[data-step]').forEach(b=>b.onclick=()=>select(index+Number(b.dataset.step)));
  document.addEventListener('keydown',e=>{
    if(!zoom.open&&!e.target.closest('.gallery'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
  });
  for(const area of [shot,large]){
    let start;
    area.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    area.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5){if(e.cancelable)e.preventDefault();select(index+(dx<0?1:-1))}
      start=null;
    },{passive:false});
  }
}
// Only check releases for the project being viewed. Static metadata works offline.
async function version(el){
  const name=el.dataset.release;
  const key='release-'+name;
  let cached;
  try{cached=JSON.parse(store.get(key)||'null')}catch{}
  if(cached?.tag)el.textContent=cached.tag.startsWith('v')?cached.tag:'v'+cached.tag;
  if(local||!navigator.onLine||Date.now()-cached?.time<21600000)return;
  try{
    const r=await fetch('https://api.github.com/repos/iK4w4/'+encodeURIComponent(name)+'/releases/latest',{referrerPolicy:'no-referrer'});
    if(!r.ok)return;
    const tag=(await r.json()).tag_name;
    if(typeof tag==='string'&&tag.length<42){
      el.textContent=tag.startsWith('v')?tag:'v'+tag;
      store.set(key,JSON.stringify({time:Date.now(),tag}));
    }
  }catch{}
}
if($('[data-release]'))version($('[data-release]'));
