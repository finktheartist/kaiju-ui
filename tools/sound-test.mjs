// Run with Node and Playwright. An optional BASE points at a hosted checkout.
// Read actual Web Audio starts and decoded samples, without replacing the audio device.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {NAMES} from './build.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT || 'playwright');
const base=process.env.BASE || new URL('../',import.meta.url).href;
const browser=await chromium.launch();
const errors=[];
let passed=0;
const ctx=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}});
await ctx.addInitScript(()=>{
  window.plays=[];window.stopped=0;
  const {start,stop}=AudioBufferSourceNode.prototype;
  AudioBufferSourceNode.prototype.start=function(when,offset,duration){
    const buf=this.buffer,samples=buf.getChannelData(0);
    let peak=0;
    for(let i=Math.floor(offset*buf.sampleRate);i<(offset+duration)*buf.sampleRate;i++)
      peak=Math.max(peak,Math.abs(samples[i]));
    plays.push({offset,peak,at:performance.now(),state:this.context.state});
    return start.call(this,when,offset,duration);
  };
  AudioBufferSourceNode.prototype.stop=function(...args){window.stopped++;return stop.apply(this,args)};
});
const p=await ctx.newPage();
p.on('pageerror',e=>errors.push(e.message));
p.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))errors.push('External request '+r.url().slice(0,90))});
const one={
  accordion:['#key0','pry'],radio:['label','flap'],rating:['label:nth-of-type(5)','lamp'],
  night:['.switch','return'],takes:['.more','pickup'],agent:['.start','pickup'],
  weather:['label:nth-of-type(3)','thunder'],aperture:['.keys button:last-child','beam'],
  trim:['input','pry','ArrowRight'],volume:['input','tick','ArrowRight'],scrub:['input','rail','ArrowRight']
};
try{
 for(const id of NAMES){
  const file=readFileSync(new URL('../src/sound/'+id+'.js',import.meta.url),'utf8');
  const marks=JSON.parse(file.match(/makeScore\((\{.*\}),/)[1]);
  await p.goto(base+id+'/index.html');
  const el=p.locator('kaiju-'+id).first();
  await el.evaluate(e=>e.ready);
  await p.waitForTimeout(110);
  const tap=selector=>el.locator(selector).first().tap();
  const key=(selector,k)=>el.locator(selector).first().press(k);
  const expect=async names=>{
    await p.waitForTimeout(135);
    const log=await p.evaluate(()=>window.plays.splice(0));
    const got=log.map(a=>Object.keys(marks).find(key=>marks[key][0]===a.offset));
    assert.deepEqual(got,names,id+' expected '+names+' heard '+got);
    assert(log.every(s=>s.state==='running'&&s.peak>.015&&s.peak<1),id+' silent, clipped or blocked');
    passed++;
  };
  await expect([]);
  if(one[id]){
    const [selector,name,k]=one[id];
    if(k)await key(selector,k);else await tap(selector);
    await expect([name]);
  }
  if(id==='password'){
    await el.locator('input').pressSequentially('ABC1!xyz00');
    await p.waitForTimeout(1650);
    const log=await p.evaluate(()=>window.plays);
    const bolts=log.filter(a=>a.offset===marks.lock[0]);
    assert.equal(bolts.length,3,'three bolts');
    assert(log.some(a=>a.offset===marks.door[0]),'vault lands');
    await p.evaluate(()=>window.plays.length=0);
    await key('input','Backspace');await expect(['unlock']);
  }
  if(id==='drop'){
    const car=el.locator('.haul');
    await car.scrollIntoViewIfNeeded();
    const r=await car.boundingBox();
    await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
    await p.mouse.down();await p.waitForTimeout(190);await p.mouse.up();await p.waitForTimeout(1620);
    await expect(['pickup','roll','slurp','bite']);
    await p.waitForTimeout(950);
    await key('.haul','Enter');await el.evaluate(e=>e.formResetCallback());
    await p.waitForTimeout(1470);await expect(['roll']);
  }
  if(id==='progress'){
    await key('input','End');await expect(['blast']);
    await el.evaluate(e=>{e.value=40;e.value=100});await expect([]);
  }
  if(id==='checklist'){
    await tap('label');await p.waitForTimeout(480);await expect(['sweep','collapse']);
    await tap('label');await expect(['return']);
    await tap('label');await tap('label');await p.waitForTimeout(490);await expect(['sweep','return']);
  }
  if(id==='send'){
    await el.locator('button').focus();
    await p.keyboard.down('Space');await p.waitForTimeout(275);await p.keyboard.up('Space');
    await expect(['jet','return']);
    await p.keyboard.down('Space');await p.waitForTimeout(2290);await p.keyboard.up('Space');
    await expect(['jet','sweep','blast']);
  }
  if(id==='volume'){
    await tap('.listen');await p.waitForTimeout(200);
    assert(await el.evaluate(e=>e.audio.currentTime>0&&e.roaring));
    await tap('.listen');
  }
  if(id==='takes'){
    await p.locator('[data-effects]').click();await tap('.less');await expect([]);
    await p.reload();await tap('.more');await expect([]);
    await p.locator('[data-effects]').click();await tap('.less');await expect(['return']);
    await el.evaluate(e=>e.setAttribute('silent',''));await tap('.more');await expect([]);
    await el.evaluate(e=>e.removeAttribute('silent'));await tap('.less');await expect(['return']);
  }
  if(id==='weather'){
    await el.evaluate(e=>e.remove());
    assert(await p.evaluate(()=>window.stopped>0),'disconnect must stop the thunder');
  }
  console.log('ok',id);
 }
 assert.deepEqual(errors,[]);
 console.log(passed+' playback checks passed on '+NAMES.length+' controls');
}finally{await browser.close()}
