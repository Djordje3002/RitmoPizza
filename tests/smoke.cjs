// Run after starting a static server at the project root. See README.md.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.RITMO_URL || 'http://127.0.0.1:8000/';

async function run(engine, name, width, height, reducedMotion) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({viewport:{width,height},reducedMotion});
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status()>=400) errors.push(response.url());
    });
    const at = selector => page.locator(selector);
    const frame = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
    const jump = async selector => {
      await at(selector).evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
      await frame();
    };
    const box = selector => at(selector).boundingBox();
    const fits = async selector => {
      const bounds = await box(selector);
      assert(bounds && bounds.width>0 && bounds.x>=-1 && bounds.x+bounds.width<=width+1, selector+' overflow: '+JSON.stringify(bounds));
    };
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready.then(()=>true));
    await frame();
    assert.equal(await at('.items article').count(),4);
    await at('#next').click();
    await page.waitForFunction(()=>document.querySelector('h1').getAttribute('aria-label')==='Margherita');
    assert.equal(await at('#stage').evaluate(el=>el.scrollTop),0);
    await page.evaluate(()=>window.scrollTo(0,(document.querySelector('#voyage').offsetHeight-innerHeight)*.37));
    await at('.cut').waitFor({state:'visible'});
    assert.equal(await at('.pie:last-child .wedge').count(),8);
    await page.evaluate(()=>window.scrollTo(0,document.querySelector('#voyage').offsetHeight-innerHeight));
    await at('.boxed').waitFor({state:'visible'});
    await jump('#duo');
    await fits('#duo-title');
    await fits('.twin');
    assert.equal(await at('#combine span').textContent(),'€15.50');
    await page.getByRole('button',{name:'Next left half'}).click();
    assert.equal(await at('#combine span').textContent(),'€14');
    await at('#combine').click();
    await jump('#sodas');
    await fits('#soda-title');
    await page.getByRole('button',{name:'Next soda'}).click();
    assert.equal(await at('.soda-name strong').textContent(),'Limone');
    await at('#add-drink').click();
    await at('.bagbtn').click();
    assert.equal(await at('.line').count(),2);
    assert.equal(await at('.total span').textContent(),'€18');
    await page.getByRole('button',{name:'Add another Limone'}).click();
    assert.equal(await at('.total span').textContent(),'€22');
    await at('.checkout button').click();
    assert.equal(await at('.empty h3').textContent(),'Demo complete!');
    await at('.close').click();
    await jump('#kitchen');
    for(const index of [0,1,2]){
      const button=at('.process-nav button').nth(index);
      await button.click();
      await page.waitForFunction(i=>document.querySelectorAll('.process-nav button')[i].getAttribute('aria-current')==='step',index);
      await page.waitForFunction(i=>getComputedStyle(document.querySelectorAll('.process-copy')[i]).opacity>.92,index);
      const photo=at('.process img').nth(index);
      await photo.evaluate(el=>el.decode());
      assert(await photo.evaluate(el=>el.naturalWidth>0));
    }
    await jump('.outro');
    await fits('.outro h2');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.deepEqual(errors,[]);
    console.log(name,width+'x'+height,reducedMotion,'passed');
  } finally {
    await browser.close();
  }
}
(async()=>{
  for(const [engine,name] of [[chromium,'Chromium'],[webkit,'WebKit']]){
    await run(engine,name,1440,900,'no-preference');
    await run(engine,name,390,844,'no-preference');
    await run(engine,name,360,740,'reduce');
  }
})().catch(error=>{console.error(error);process.exitCode=1});
