'use strict';
const pizzas = [
  {id:'diavola', name:'Diavola', tag:'Hot & heavy', price:16, color:'#ce3320', alt:'spicy salami and basil',
   ingredients:'Spicy salami, San Marzano tomato, fior di latte, fresh basil & chilli oil.', garnish:['leaf','pepper','leaf','salami']},
  {id:'margherita', name:'Margherita', tag:'The classic', price:13, color:'#196546', alt:'tomato, mozzarella and basil',
   ingredients:'San Marzano tomato, creamy fior di latte, fresh basil & extra virgin olive oil.', garnish:['tomato','leaf','tomato','leaf']},
  {id:'bosco', name:'Bosco', tag:'Into the woods', price:17, color:'#853325', alt:'mushrooms and Parmesan',
   ingredients:'Roasted mushrooms, mozzarella, garlic, sage, shaved Parmesan & truffle oil.', garnish:['leaf','leaf','leaf','leaf']},
  {id:'verde', name:'Verde', tag:'Garden party', price:15, color:'#436330', alt:'pesto, yellow tomatoes and courgette',
   ingredients:'Basil pesto, stracciatella, courgette ribbons, yellow tomatoes & pine nuts.', garnish:['leaf','tomato','leaf','tomato']}
];
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const clamp = n => Math.max(0,Math.min(n,1));
const lerp = (a,b,p) => a+(b-a)*p;
const smooth = (a,b,n) => {const t=clamp((n-a)/(b-a));return t*t*(3-2*t)};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(max-aspect-ratio:3/4), (max-width:740px) and (orientation:portrait), (max-width:740px) and (min-height:631px)');
const stage = $('#stage'), voyage = $('#voyage'), food = $('#food'), hero = $('.hero'), poster = $('.poster');
const header = $('header'), navToggle = $('.mobilebtn'), price = $('.price-stamp'), layer = $('.floaters');
const box = $('#pack'), lid = $('#lid'), fold = $('.fold'), cut = $('.cut'), boxed = $('.boxed');
const root = document.documentElement, bag = $('#bag'), toast = $('.toast');
const ease = 'cubic-bezier(.22,.8,.23,1)';
const photo = p => 'assets/'+p.id+'.webp';
let current=0, switching=false, activePie=$('.pie'), wedges=[], dialogMode='cart';
let timer, raf=0, progress=0, target=0, lastScroll=0, lastTime=0, duration=1;
let mx=0,my=0,aimX=0,aimY=0;
let layout={};
// Only known catalogue IDs and quantities are saved. Prices come from this catalogue.
const drinks=[
  {id:'arancia',name:'Arancia',fruit:'Blood orange',art:'orange',sky:'#a9dcf6',ink:'#123778',price:4},
  {id:'limone',name:'Limone',fruit:'Sicilian lemon',art:'lemon',sky:'#b8eac8',ink:'#0b503b',price:4},
  {id:'amarena',name:'Amarena',fruit:'Sour cherry',art:'cherry',sky:'#ffc0cf',ink:'#811631',price:4}
];
const halfPies=pizzas.flatMap((left,i)=>pizzas.slice(i+1).map(right=>({
  id:left.id+'-'+right.id, name:left.name+' + '+right.name,
  price:(left.price+right.price)/2, halves:[left,right]
})));
const catalogue=[...pizzas,...halfPies,...drinks];
const euros=n=>'€'+(Number.isInteger(n)?n:n.toFixed(2));
function thumbnail(item){
  if(item.art)return '<div class="thumb"><span class="soda-art '+item.art+'"></span></div>';
  if(item.halves)return '<div class="thumb">'+item.halves.map(p=>'<img src="'+photo(p)+'" alt="">').join('')+'</div>';
  return '<img src="'+photo(item)+'" alt="">';
}
let cart = {};
try {
  const old=JSON.parse(localStorage.getItem('ritmo-orders-v1') || '{}');
  for(const item of catalogue) if(Number.isInteger(old[item.id]) && old[item.id]>0) cart[item.id]=Math.min(old[item.id],99);
} catch {}
const motion=(node,frames,ms,delay=0,curve=ease)=>{
  if(!reduced.matches) return node.animate(frames,{duration:ms,delay,easing:curve,fill:'backwards'});
};
function texture(){
  const c=document.createElement('canvas'); c.width=c.height=160;
  const ctx=c.getContext('2d'), pixels=ctx.createImageData(160,160);
  for(let i=0;i<pixels.data.length;i+=4){
    const value=Math.random()*255;
    pixels.data.set([value,value,value,255],i);
  }
  ctx.putImageData(pixels,0,0);
  root.style.setProperty('--grain','url('+c.toDataURL()+')');
  root.style.setProperty('--burst','polygon('+Array.from({length:44},(_,i)=>{
    const a=i*Math.PI/22, r=i%2?44.8:50;
    return (50+Math.cos(a)*r)+'% '+(50+Math.sin(a)*r)+'%';
  }).join(',')+')');
  const strip='<span>Ritmo Pizza Club<b>✳</b>Hand-stretched<b>✳</b>Wood-fired<b>✳</b>48-hour dough<b>✳</b></span>';
  $('.belt>div').innerHTML=strip.repeat(6);
}
function fitTitle(){
  const w=stage.clientWidth;
  const size=Math.min(layout.h*(portrait.matches?.168:.317), w*(portrait.matches?.41:.25));
  poster.style.fontSize=size+'px';
  const natural=poster.offsetWidth||1;
  const wanted=portrait.matches?.9:current===1?.842:.735;
  poster.style.setProperty('--stretch',Math.min(1.55,w*wanted/natural));
}
function makeSlices(pie,p){
  const area=pie.querySelector('.slices'); area.replaceChildren();
  return Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4-Math.PI/2;
    const outer=document.createElement('div'),slice=document.createElement('div');
    outer.className='slice-shadow'; slice.className='wedge';
    const xy=angle=>(50+Math.cos(angle)*94)+'% '+(50+Math.sin(angle)*94)+'%';
    slice.style.clipPath='polygon(50% 50%,'+xy(a-.394)+','+xy(a+.394)+')';
    slice.style.backgroundImage='url('+photo(p)+')';
    outer.append(slice);area.append(outer);
    return {el:outer,angle:a,lag:((i+2)%8)/7};
  });
}
function showTitle(direction=1,first=false){
  const p=pizzas[current];
  poster.setAttribute('aria-label',p.name);
  poster.replaceChildren(...[...p.name.toUpperCase()].map(letter=>{
    const node=document.createElement('span');node.setAttribute('aria-hidden','true');node.textContent=letter;return node;
  }));
  fitTitle();
  [...poster.children].forEach((node,i)=>motion(node,[
    {transform:'translateY('+(direction*62)+'%) rotate('+(direction*7)+'deg)',opacity:0},
    {transform:'translateY(0) rotate(0deg)',opacity:1}
  ],first?860:630,i*31));
  $('.copy h2').textContent=p.tag;$('.copy p').textContent=p.ingredients;
  $('.price-stamp b').textContent='€'+p.price;
  $('#number').textContent='0'+(current+1);
  $('.rail i').style.transform='translateX('+(100*current)+'%)';
  food.setAttribute('aria-label',p.name+' with '+p.alt);
  $('.add').setAttribute('aria-label','Add '+p.name+' to bag for €'+p.price);
  motion($('.copy'),[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],540,90);
  motion(price.firstElementChild,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)'}],440,120);
  $$('.float i').forEach((el,i)=>{
    el.className=p.garnish[i]; motion(el,[{opacity:0,translate:'0 70px',rotate:'-75deg'},{opacity:1,translate:'0',rotate:'0deg'}],850,i*50);
  });
  document.querySelector('meta[name=theme-color]').content=p.color;
}
async function change(index,direction=1){
  if(switching || index===current) return;
  switching=true;
  const p=pizzas[index], previous=activePie, next=document.createElement('div');
  next.className='pie';
  const image=new Image(); image.className='whole';image.alt='';image.src=photo(p);
  try {await image.decode()}catch{notice('Image unavailable. Please try again.');switching=false;return}
  next.append(image);const pieces=document.createElement('div');pieces.className='slices';next.append(pieces);
  const oldColor=pizzas[current].color;
  current=index;food.append(next);activePie=next;wedges=makeSlices(next,p);
  showTitle(direction);
  const end=direction*105;
  if(progress<.025){
    motion(stage,[{backgroundColor:oldColor},{backgroundColor:p.color}],700);
    motion(previous,[{transform:'scale(1) rotate(0deg)',opacity:1},{transform:'translateX('+(-end)+'%) scale(.6) rotate('+(-end)+'deg)',opacity:0}],550,0,'cubic-bezier(.55,0,.7,.25)');
  }
  const enter=motion(next,[{transform:'translateX('+end+'%) scale(.64) rotate('+end+'deg)',opacity:0},{offset:.36,opacity:1},{transform:'translateX(0) scale(1) rotate(0deg)',opacity:1}],820,0,'cubic-bezier(.18,.74,.18,1)');
  previous.style.opacity=0;
  // Remove the old pizza after its exit and keep only the active set of wedges.
  animate();
  if(enter) await enter.finished.catch(()=>{});
  previous.remove();switching=false;
}
function step(d){change((current+d+pizzas.length)%pizzas.length,d)}
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);
let drag=null;
food.addEventListener('pointerdown',e=>{
  if(progress>.02||switching)return;
  drag={x:e.clientX,y:e.clientY};food.setPointerCapture(e.pointerId);
});
food.addEventListener('pointermove',e=>{
  if(!drag||reduced.matches)return;
  const v=Math.min(1,Math.max(-1,(e.clientX-drag.x)/180));
  activePie.style.transform='translateX('+v*12+'%) rotate('+v*28+'deg)';
});
function release(e){
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
  activePie.style.transform='';
  if(e.type==='pointerup'&&Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)) step(dx<0?1:-1);
}
food.addEventListener('pointerup',release);food.addEventListener('pointercancel',release);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeNav();
  if(bag.open||header.classList.contains('open')||window.scrollY>40||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
const interpolateColor=(a,b,f)=>{
  if(f<=0)return a;if(f>=1)return b;
  return 'rgb('+[1,3,5].map(k=>Math.round(lerp(parseInt(a.slice(k,k+2),16),parseInt(b.slice(k,k+2),16),f))).join(',')+')';
};
function measure(){
  const w=stage.clientWidth,h=stage.clientHeight;
  layout={w,h,m:portrait.matches,size:food.offsetWidth,pack:box.offsetWidth,start:food.offsetTop,x:box.offsetLeft,y:box.offsetTop};
  duration=voyage.offsetHeight-h;
  fitTitle();
}
function chapter(node,visibility,shift){
  node.style.opacity=visibility;
  node.style.visibility=visibility>.015?'visible':'hidden';
  node.inert=visibility<.45;
  node.style.transform='translateY(calc(-50% + '+shift+'px))';
}
function render(p){
  const {m,w,h,size,pack,start,x,y}=layout;
  const drift=smooth(0,.315,p),cross=smooth(.475,.75,p),vanish=smooth(.005,.145,p);
  const spread=smooth(.105,.315,p)*(1-smooth(.48,.74,p));
  const packIn=smooth(.49,.73,p),close=smooth(.752,.953,p);
  const color=interpolateColor(interpolateColor(pizzas[current].color,'#ffedc7',smooth(.08,.275,p)),'#184532',smooth(.5,.72,p));
  stage.style.backgroundColor=color;
  const alpha=1-vanish;
  hero.style.opacity=alpha;hero.inert=alpha<.6;
  hero.style.transform='translateY('+(-vanish*.115*h)+'px)';
  price.style.opacity=alpha;price.style.scale=1-vanish*.3;
  layer.style.opacity=alpha;layer.style.transform='translate3d('+(mx*13)+'px,'+(my*12-vanish*.22*h)+'px,0) scale('+(1+vanish*.28)+')';
  const first=lerp(w/2,m?w*.5:w*.705,drift),second=lerp(start,m?h*.324:h*.514,drift);
  const fx=lerp(first,x,cross)+mx*6*alpha, fy=lerp(second,y,cross)+my*5*alpha;
  const diam=lerp(lerp(size,m?Math.min(.64*w,.35*h):Math.min(.348*w,.565*h),drift),pack*.82,cross);
  const rotation=160*drift+cross*186-9*packIn;
  food.style.transform='translate3d(calc(-50% + '+(fx-w/2)+'px),calc(-50% + '+(fy-start)+'px),0) rotate('+rotation+'deg) scale('+diam/size+')';
  food.style.pointerEvents=p<.025?'auto':'none';
  const split=spread>.001;
  activePie.firstElementChild.style.display=split?'none':'block';
  activePie.lastElementChild.style.display=split?'block':'none';
  if(split) for(const s of wedges){
    const open=smooth(.1+s.lag*.060,.30+s.lag*.040,p)*(1-smooth(.462+s.lag*.066,.68+s.lag*.058,p));
    const distance=size*.174*open, angle=s.angle;
    s.el.style.transform='translate3d('+distance*Math.cos(angle)+'px,'+distance*Math.sin(angle)+'px,0) rotate('+(open*(s.lag-.5)*13)+'deg)';
  }
  const boxTilt=-9*packIn+34*(1-packIn)+5*close;
  const boxTransform='translate3d(-50%,calc(-50% + '+((1-packIn)*h*.58)+'px),0) rotate('+boxTilt+'deg) scale('+(1-.26*(1-packIn))+')';
  box.style.transform=lid.style.transform=boxTransform;
  box.style.opacity=packIn; lid.style.opacity=smooth(.72,.775,p);
  fold.style.transform='rotateX('+(168*(1-close))+'deg)';
  chapter(cut,smooth(.2,.305,p)*(1-smooth(.445,.548,p)),(1-drift)*70-cross*140);
  chapter(boxed,smooth(.655,.775,p),(1-cross)*95);
  if(close>.99)food.style.visibility='hidden';else food.style.visibility='visible';
}
function tick(ts){
  raf=0;
  const dt=Math.min(55,ts-(lastTime||ts-16));lastTime=ts;
  const k=1-Math.exp(-dt/82);
  progress=lerp(progress,target,k);mx=lerp(mx,aimX,k);my=lerp(my,aimY,k);
  if(Math.abs(progress-target)<.00022)progress=target;
  const p=reduced.matches?(target<.24?0:target<.62?.385:1):progress;
  render(p);
  if(progress!==target||Math.abs(mx-aimX)>.003||Math.abs(my-aimY)>.003)animate();
}
function animate(){if(!raf)raf=requestAnimationFrame(tick)}
function onScroll(){
  const y=Math.max(0,window.scrollY);
  target=clamp(y/Math.max(1,duration));
  header.classList.toggle('pinned',y>36);
  if(!header.classList.contains('open') && Math.abs(y-lastScroll)>3){
    header.classList.toggle('hidden',y>75&&y>lastScroll&&!header.contains(document.activeElement));
    lastScroll=y;
  }
  if(y<=duration+layout.h||progress!==target)animate();
}
stage.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches||target>.15)return;
  aimX=(e.clientX/layout.w-.5)*2;aimY=(e.clientY/layout.h-.5)*2;animate();
});
stage.addEventListener('pointerleave',()=>{aimX=0;aimY=0;animate()});
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',()=>{measure();onScroll();animate()});
reduced.addEventListener('change',()=>{aimX=aimY=0;animate()});
function closeNav(){
  header.classList.remove('open');navToggle.setAttribute('aria-expanded','false');navToggle.setAttribute('aria-label','Open navigation');
}
navToggle.onclick=()=>{
  if(header.classList.contains('open'))return closeNav();
  header.classList.add('open');navToggle.setAttribute('aria-expanded','true');navToggle.setAttribute('aria-label','Close navigation');
};
header.addEventListener('focusin',()=>header.classList.remove('hidden'));
function go(hash){
  closeNav();
  const dest=document.getElementById(hash.slice(1));
  if(!dest)return;
  const y=hash==='#box'?duration:hash==='#top'?0:dest.getBoundingClientRect().top+window.scrollY-(hash==='#menu'?74:0);
  window.scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'});
}
function navigate(hash){
  if(location.hash!==hash)history.pushState(null,'',hash);
  go(hash);
}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();navigate(a.getAttribute('href'));
});
window.addEventListener('popstate',()=>go(location.hash||'#top'));
function notice(message){
  toast.textContent=message;toast.classList.add('shown');
  clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('shown'),2100);
}
function saveBag(){
  const quantity=Object.values(cart).reduce((a,b)=>a+b,0);
  $('[data-count]').textContent=quantity;
  $('.bagbtn').setAttribute('aria-label','Open bag, '+quantity+(quantity===1?' item':' items'));
  try{localStorage.setItem('ritmo-orders-v1',JSON.stringify(cart))}catch{}
}
function add(p){
  if(cart[p.id]===99){notice('Bag limit reached for '+p.name);return}
  cart[p.id]=(cart[p.id]||0)+1;saveBag();notice(p.name+' added to bag');
  header.classList.remove('hidden');
  motion($('.bagbtn'),[{transform:'scale(1)'},{transform:'scale(1.14) rotate(-3deg)'},{transform:'none'}],460);
}
$('.add').onclick=()=>add(pizzas[current]);
function renderMenu(){
  $('.items').innerHTML=pizzas.map((p,i)=>`<article class="item"><img src="${photo(p)}" alt="" loading="lazy">
    <button class="name" data-view="${i}" aria-label="Preview ${p.name}">${p.name}</button><p>${p.ingredients}</p>
    <span class="cost">€${p.price}</span><button class="row-add" data-i="${i}" aria-label="Add ${p.name} to bag"><i class="plus"></i></button></article>`).join('');
  $$('.row-add').forEach(b=>b.onclick=()=>add(pizzas[+b.dataset.i]));
  $$('.name').forEach(b=>b.onclick=()=>{change(+b.dataset.view);navigate('#top')});
}
function renderBag(){
  const lines=catalogue.filter(p=>cart[p.id]);
  const sum=lines.reduce((total,p)=>total+cart[p.id]*p.price,0);
  const content=$('.bag-content'),checkout=$('.checkout');
  checkout.replaceChildren();
  if(dialogMode==='complete'||!lines.length){
    const placed=dialogMode==='complete';
    content.innerHTML=`<div class="empty"><img src="assets/mascot.webp" alt=""><h3>${placed?'Demo complete!':'No slices yet'}</h3><p>${placed?'Your sample order is complete. No payment was taken and no order was sent to a kitchen.':'Pick a pizza or soda to start your bag.'}</p><button class="cta">View menu <i class="arrow"></i></button></div>`;
    $('.empty button').onclick=()=>{bag.close();navigate('#menu')};return;
  }
  content.innerHTML=lines.map(p=>`<div class="line">
    ${thumbnail(p)}<div><h3>${p.name}</h3>
    <span class="quant"><button data-minus="${p.id}" aria-label="Remove one ${p.name}">−</button>${cart[p.id]}<button data-plus="${p.id}" aria-label="Add another ${p.name}" ${cart[p.id]===99?'disabled':''}>+</button></span>
    </div><strong>${euros(cart[p.id]*p.price)}</strong></div>`).join('');
  checkout.innerHTML=`<div class="total" aria-live="polite">Total <span>${euros(sum)}</span></div><p>This is a demo. No payment or real order will be placed.</p><button class="cta">Finish demo order <i class="arrow"></i></button>`;
  $$('.quant button').forEach(b=>b.onclick=()=>{
    const id=b.dataset.minus||b.dataset.plus;
    cart[id]+=b.dataset.minus?-1:1;if(!cart[id])delete cart[id];
    saveBag();renderBag();const again=$('[data-'+(b.dataset.minus?'minus':'plus')+'="'+id+'"]');
    (again&&!again.disabled?again:$('.close')).focus({preventScroll:true});
  });
  $('.checkout button').onclick=()=>{cart={};dialogMode='complete';saveBag();renderBag();$('.empty button').focus()};
}
$('.bagbtn').onclick=()=>{
  closeNav();dialogMode='cart';renderBag();bag.showModal();
  motion(bag,[{transform:'translateX(100%)'},{transform:'translateX(0)'}],440);
};
$('.close').onclick=()=>bag.close();
bag.addEventListener('click',e=>{if(e.target===bag&&e.clientX<bag.getBoundingClientRect().left)bag.close()});
texture();renderMenu();saveBag();measure();onScroll();
progress=target;wedges=makeSlices(activePie,pizzas[0]);showTitle(1,true);render(progress);
document.fonts.ready.then(()=>{measure();animate()});
if(!target)motion(activePie,[{opacity:0,transform:'translateY(32%) rotate(-58deg) scale(.74)'},{opacity:1,transform:'none'}],1100);
if(location.hash==='#box')go('#box');
const observer=new IntersectionObserver(es=>es.forEach(entry=>{
  if(!entry.isIntersecting)return;
  const el=entry.target;
  motion(el,[{opacity:0,transform:'translateY(45px)'},{opacity:1,transform:'none'}],820);
  observer.unobserve(el);
}),{threshold:.09});
$$('.menu-title,.item').forEach(el=>observer.observe(el));

