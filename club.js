'use strict';
(() => {
  // Keep the two halves distinct. Mirrored choices share a single bag entry.
  const duo = $('#duo');
  const halves = $$('.slice-side');
  const choices = $$('.choice');
  const walls = $$('.split-back i');
  const selected = [0, 3];
  const colours = ['#bd2c18', '#1a5c43', '#762943', '#3c5c24'];
  const wrap = (i, count) => (i + count) % count;
  const pair = () => halfPies.find(item => selected.every(i => item.halves.includes(pizzas[i])));

  function showHalf(side, direction = 0) {
    const pizza = pizzas[selected[side]];
    const half = halves[side];
    const name = choices[side].querySelector('strong');
    half.setAttribute('aria-label', 'Change '+(side ? 'right' : 'left')+' half, currently '+pizza.name);
    const img = half.firstElementChild;
    if (img.getAttribute('src') !== photo(pizza)) img.src = photo(pizza);
    walls[side].style.backgroundColor = colours[selected[side]];
    name.textContent = pizza.name;
    $('#combine span').textContent = euros(pair().price);
    if (!direction) return;
    const sign = side ? 1 : -1;
    motion(img, [
      {opacity:0, transform:'translateX('+sign*31+'%) rotate('+direction*sign*36+'deg) scale(.72)'},
      {opacity:1, offset:.7, transform:'translateX('+(-sign*1.8)+'%) rotate(0) scale(1.01)'},
      {transform:'none', opacity:1}
    ],650);
    motion(name, [{opacity:0, transform:'translateY(18px)'},{opacity:1, transform:'none'}],490);
    motion($('#combine span'), [{transform:'scale(.72)'},{transform:'scale(1)'}],430);
  }

  function cycle(side, direction) {
    do {
      selected[side] = wrap(selected[side]+direction, pizzas.length);
    } while (selected[side] === selected[1-side]);
    showHalf(side, direction);
  }

  choices.forEach((choice, i) => {
    showHalf(i);
    halves[i].onclick = () => cycle(i,1);
    choice.querySelectorAll('button').forEach((button, j) => {
      button.onclick = () => cycle(i, j ? 1 : -1);
    });
  });
  $('#combine').onclick = () => {
    add(pair());
    motion($('.twin'), [{transform:'scale(1)'},{transform:'scale(.93) rotate(3deg)'},{transform:'none'}],550);
  };

  // One rotating set of product buttons, with the leading can always selectable.
  const sodas = $('#sodas');
  const cooler = $('.cooler');
  const cans = $$('.drink');
  let flavour = 0;
  function pour(index, initial = false) {
    flavour = wrap(index, drinks.length);
    const product = drinks[flavour];
    sodas.style.setProperty('--sky', product.sky);
    sodas.style.setProperty('--ink-soda', product.ink);
    cans.forEach((can, i) => {
      const position = wrap(i-flavour+1,3)-1;
      can.dataset.slot = position;
      can.setAttribute('aria-pressed', String(position===0));
    });
    $('.soda-name strong').textContent = product.name;
    $('.soda-name p').textContent = product.fruit+' · 330 ml';
    $('#add-drink').setAttribute('aria-label','Add '+product.name+' to bag for '+euros(product.price));
    if (!initial) {
      motion($('.soda-name'), [{transform:'translateY(22px)',opacity:0},{transform:'none',opacity:1}],550);
      motion($('.fizz'), [{opacity:.25},{opacity:1}],550);
    }
  }
  pour(0,true);
  cans.forEach((can, i) => {
    can.onclick = () => {
      if (flavour!==i) pour(i);
      else motion(can.firstElementChild,[{rotate:'0deg'},{rotate:'-9deg'},{rotate:'5deg'},{rotate:'0deg'}],540);
    };
  });
  $$('.soda-bar .controls button').forEach((button, i) => {
    button.onclick = () => pour(flavour + (i ? 1 : -1));
  });
  $('#add-drink').onclick = () => {
    add(drinks[flavour]);
    motion(cans[flavour].firstElementChild,[{scale:1},{scale:.88},{scale:1}],420);
  };
  let swipe;
  cooler.addEventListener('touchstart', e => {
    if (e.touches.length===1) swipe=e.touches[0];
  }, {passive:true});
  cooler.addEventListener('touchcancel', () => {swipe=null});
  cooler.addEventListener('touchend', e => {
    if (!swipe) return;
    const dx=e.changedTouches[0].clientX-swipe.clientX;
    const dy=e.changedTouches[0].clientY-swipe.clientY;
    swipe=null;
    if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      pour(flavour + (dx<0 ? 1 : -1));
    }
  },{passive:false});

  const fizz = $('.fizz');
  for (let i=0; i<33; i++) {
    const bubble = document.createElement('i');
    bubble.style.left = ((i*37.71)%100)+'%';
    bubble.style.width = (4+(17*i)%23)+'px';
    bubble.style.setProperty('--sway', (Math.sin(i*33)*65)+'px');
    bubble.style.animationDuration = (5+(i*9)%7)+'s';
    bubble.style.animationDelay = -(i*.83)+'s';
    fizz.append(bubble);
  }
  new IntersectionObserver(([entry]) => sodas.classList.toggle('visible',entry.isIntersecting)).observe(sodas);

  const kitchen = $('#kitchen');
  const shots = $$('.process').map(el => ({
    el, img:el.querySelector('img'), copy:el.querySelector('.process-copy')
  }));
  const tabs = $$('.process-nav button');
  const counter = $('.counter');
  const farewell = $('.outro');
  const lastWords = $$('.farewell h2 span');
  const seal = $('.seal');
  const heading = $$('#duo-title span');
  const posterSoda = $('.soda-poster');
  const road = $('.checks');
  let kitchenIndex = -1;
  const travel = () => Math.max(1,kitchen.offsetHeight-counter.offsetHeight);

  tabs.forEach((button, index) => {
    button.onclick = () => window.scrollTo({
      top:window.scrollY+kitchen.getBoundingClientRect().top+travel()*[.045,.5,.955][index],
      behavior:reduced.matches ? 'instant' : 'smooth'
    });
  });

  function film(value) {
    const p = clamp(value);
    const active = p<.27 ? 0 : p<.73 ? 1 : 2;
    const discrete = reduced.matches;
    const first = discrete ? Number(active>0) : smooth(.175,.365,p);
    const last = discrete ? Number(active>1) : smooth(.635,.825,p);
    // A moving diagonal seam reveals the next photo in a single continuous scroll.
    shots.forEach(({el,img,copy}, i) => {
      const reveal = [1,first,last][i];
      const exit = [first,last,0][i];
      if (i>0) {
        const x = (1-reveal)*111;
        el.style.clipPath = 'polygon('+x+'% 0,100% 0,100% 100%,'+(x-11)+'% 100%)';
      }
      el.style.visibility = reveal===0 || exit===1 ? 'hidden' : 'visible';
      const local = clamp((p-i*.365+.03)/.52);
      img.style.transform = discrete ? 'none' : 'scale('+(1.125-local*.117)+') translateX('+((1-local)*1.55)+'%)';
      const lift = (1-smooth(.40,1,reveal))*55-exit*65;
      copy.style.opacity = smooth(.48,.98,reveal)*(1-smooth(0,.5,exit));
      copy.style.transform = 'translateY('+lift+'px)';
      const fill = active>i ? 1 : active<i ? 0 : clamp((p-[0,.27,.73][i])/[.27,.46,.27][i]);
      tabs[i].style.setProperty('--fill',discrete ? Number(active>=i) : .08+.92*fill);
    });
    if (active!==kitchenIndex) {
      kitchenIndex=active;
      tabs.forEach((tab,i) => {
        if (active===i) tab.setAttribute('aria-current','step');
        else tab.removeAttribute('aria-current');
      });
    }
  }
  let frame=0;
  function updateScenes() {
    frame=0;
    const h=window.innerHeight;
    const [mix,drinksBox,k,bye]=[duo,sodas,kitchen,farewell].map(el=>el.getBoundingClientRect());
    const dist=travel();
    const near = box => box.top<h+90 && box.bottom> -90;
    const still=reduced.matches;
    if (near(mix) || still) {
      const t=still ? 1 : smooth(.96,.09,mix.top/h);
      const leave=still ? 0 : smooth(.72,.05,mix.bottom/h);
      halves.forEach((side,i) => {
        const dir = i===0 ? -1 : 1;
        const drift = 1-t+leave*.6;
        side.style.transform='translateX('+(dir*drift*125)+'%) rotate('+(dir*drift*48)+'deg)';
        heading[i].style.transform='translateX('+(dir*drift*32)+'%)';
      });
    }
    if (near(drinksBox) || still) {
      const arrive=still ? 1 : smooth(.92,.12,drinksBox.top/h);
      const leave=still ? 0 : smooth(.78,.1,drinksBox.bottom/h);
      const off=1-arrive;
      cooler.style.transform='translateY('+(off*57-leave*21)+'%) rotate('+(off*-22+leave*9)+'deg) scale('+(1-off*.36)+')';
      posterSoda.style.transform='translateY('+(off*28+leave*13)+'%) scale('+(1-off*.14)+')';
      cans.forEach((can,i) => {
        const side=Number(can.dataset.slot);
        can.style.translate=(side*off*132)+'% '+(Math.abs(side)*off*36)+'%';
      });
    }
    if (near(k) || still) film(-k.top/dist);
    if (near(bye) || still) {
      const amount=still ? 1 : smooth(1,.33,bye.top/h);
      lastWords.forEach((word,i)=>{
        word.style.transform='translateX('+((i===0?-1:1)*(1-amount)*74)+'%)';
      });
      seal.style.transform='rotate('+(amount*310-310)+'deg) scale('+(.4+.6*amount)+')';
      road.style.backgroundPositionX=(amount*100)+'px';
    }
  }
  function schedule() { if (!frame) frame=requestAnimationFrame(updateScenes) }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('pageshow',schedule);
  reduced.addEventListener('change',schedule);
  document.fonts.ready.then(schedule);
  updateScenes();
})();
