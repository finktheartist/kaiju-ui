// Native buttons, radios and ranges own the value. The miniature follows them.
(()=>{
const base="kit/"
const path=p=>assetURL(p,base).href
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
const number=(n,lo,hi)=>clamp(Math.round(Number(n)||0),lo,hi)
const defaults={send:'0',agent:'idle',volume:'62',progress:'35',takes:'3',trim:'6,24',night:'1',rating:'3'}
const icon=(id,label,d)=>`<button class="circle ${id}" type="button" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`
const lanterns=Array.from({length:5},(_,i)=>'<label><input type="radio" name="lantern" value="'+(i+1)+'" aria-label="'+(i+1)+' out of 5"><canvas width="230" height="340" aria-hidden="true"></canvas></label>').join('')
const states=['idle','loading','thinking','working','writing','paused','done','error']
const phase=t=>t<1.65?'loading':t<4.15?'thinking':t<6.8?'working':t<9.7?'writing':'done'
const controls={
 send:'<output aria-live="polite"></output>',
 agent:'<label class="phase"><output aria-live="polite"></output><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg><select aria-label="Agent state">'+states.map(x=>'<option value="'+x+'">'+x[0].toUpperCase()+x.slice(1)+'</option>').join('')+'</select></label><button class="start" type="button">Run</button>',
 volume:'<output></output>'+icon('listen','Play roar','M2 9H6L12 4V20L6 15H2ZM15 8Q20 12 15 16M18 4Q26 12 18 20'),
 progress:'<output></output><button type="button" class="start">Load</button>',
 takes:icon('less','Remove a take','M5 12h14')+'<output></output>'+icon('more','Add a take','M4 12h16M12 4v16'),
 trim:'<output></output>',
 night:'<output></output><button type="button" role="switch" aria-label="Night" class="switch"><i></i></button>',
 rating:'<div class="festival" role="radiogroup" aria-label="Rating">'+lanterns+'</div><output></output>'
}
const strip='<div class="strip"><canvas width="1056" height="126" aria-hidden="true"></canvas><input type="range" min="0" max="29" aria-label="Trim start"><input type="range" min="1" max="30" aria-label="Trim end"></div>'
const rail='<input class="rail" type="range" aria-label="Load progress" min="0" max="100" step="1">'
const cord='<button class="pull" type="button" aria-label="Pull to send"></button>'
const volume='<div class="level"><canvas width="1056" height="159" aria-hidden="true"></canvas><input type="range" min="0" max="100" aria-label="Volume"></div>'
const motion=matchMedia('(prefers-reduced-motion: reduce)')
class Miniature extends HTMLElement{
 static formAssociated=true
 constructor(){
   super()
   this.internals=this.attachInternals()
   this.attachShadow({mode:'open'})
   this.sfx=score(this)
   this.kind=this.localName.slice(6)
   this.P={tempo:1,flames:1,scale:1,accent:'#dc301d'}
   this.now=0;this.time=0
 }
 connectedCallback(){
   if(!this.scene){
     const k=this.kind
     this.shadowRoot.innerHTML=`<style>${sheet('style.css')}</style><section class="${k}"><div class="scene"><canvas width="1056" height="${k==='progress'?600:450}" aria-hidden="true"></canvas>${k==='send'?cord:k==='progress'?rail:''}</div>${k==='trim'?strip:k==='volume'?volume:''}<div class="row"><h2>${k}</h2>${controls[k]}</div></section>`
     this.q=s=>this.shadowRoot.querySelector(s)
     this.scene=this.q('.scene')
     this.output=this.q('output')
     this.inputs=[...this.shadowRoot.querySelectorAll('input')]
     KaijuInk.set(this.q('h2'))
     this.art=new KaijuStage(this,path('../art/'+(k==='send'?'depth':k)+'/'))
     this.bind()
     this.formResetCallback()
     this.ready=Promise.all([this.art.ready,KaijuProps.ready]).then(()=>{
       KaijuProps.buttons(this.shadowRoot)
       if(this.kind==='rating')KaijuProps.lamps(this)
       this.loaded=true;this.paint()
     })
   }
   this.visibility??=new IntersectionObserver(([entry])=>{this.visible=entry.isIntersecting;if(this.visible)this.dirty=true})
   this.visibility.observe(this)
   this.play()
 }
 disconnectedCallback(){this.sfx.reset();this.visibility.disconnect();this.audio?.pause();this.pause()}
 get still(){return motion.matches}
 get value(){return this._value??defaults[this.kind]}
 set value(v){
   if(!this.scene){this.setAttribute('value',v);return}
   const k=this.kind
   if(k==='agent'){
     this._value=states.includes(v)?v:'idle'
     this.changedAt=this.time
     this.job=null
   }else if(k==='trim'){
     const [a,b]=String(v).split(',')
     this.a=number(a,0,29);this.b=number(b,this.a+1,30)
     this._value=this.a+','+this.b
   }else{
     this.n=number(v,k==='rating'?1:0,{send:1,volume:100,takes:5,progress:100,night:1,rating:5}[k])
     this._value=String(this.n)
     if(k==='progress'){this.position=this.n;this.running=false;this.started=false}
   }
   this.sync()
 }
 formResetCallback(){this.sfx.reset();
   this.pull=0;this.drag=null;this.sentAt=-50;this.job=null;this.roaring=false
   if(this.audio){this.audio.pause();this.audio.currentTime=0}
   this.now=this.time=0
   this.value=this.getAttribute('value')??defaults[this.kind]
   this.art.reset();this.paint()
 }
 sync(){
   this.internals.setFormValue(this.value)
   const n=this.n,inputs=this.inputs,q=this.q
   switch(this.kind){
     case 'send':
       this.output.textContent=n?'Sent':this.pull>=.68?'Release':'Pull down';break
     case 'agent':{
       const state=this.value
       this.output.textContent=state[0].toUpperCase()+state.slice(1)
       q('select').value=state
       q('.start').textContent=this.job?(this.job.paused?'Resume':'Pause'):state==='done'?'Again':'Run'
       this.output.dataset.state=state
       break
     }
     case 'volume':
       inputs[0].value=n;inputs[0].setAttribute('aria-valuetext',n+' percent')
       this.output.textContent=n+'%'
       if(this.audio)this.audio.volume=n/100
       q('.listen').setAttribute('aria-label',this.roaring?'Stop roar':'Play roar')
       q('.listen').setAttribute('aria-pressed',String(this.roaring))
       break
     case 'progress':
       inputs[0].value=n
       inputs[0].setAttribute('aria-valuetext',n+' percent')
       this.output.textContent=n+'%'
       q('.start').textContent=this.running?'Pause':n===100?'Again':this.started?'Resume':'Load';break
     case 'takes':
       this.output.textContent=n;q('.less').disabled=n===0;q('.more').disabled=n===5;break
     case 'trim':
       inputs[0].max=this.b-1;inputs[1].min=this.a+1
       inputs[0].value=this.a;inputs[1].value=this.b
       this.output.innerHTML='0:'+String(this.a).padStart(2,'0')+' <small>–</small> 0:'+String(this.b).padStart(2,'0')+' &nbsp; <b>'+(this.b-this.a)+'s</b>';break
     case 'night':
       this.output.textContent=n?'On':'Off';q('.switch').setAttribute('aria-checked',String(!!n));break
     case 'rating':
       this.output.textContent=n+'/5'
       inputs.forEach((el,i)=>{el.checked=i+1===n;el.parentElement.classList.toggle('lit',i<n)})
       KaijuProps.lamps(this);break
   }
   this.dirty=true
 }
 emit(name){this.dispatchEvent(new Event(name,{bubbles:true,composed:true}))}
 commit(value,done=true){
   const prev=this.value
   if(String(value)===prev)return
   this.value=value
   if(this.value===prev)return
   this.soundState()
   this.art.react(prev);this.paint()
   this.emit('input');if(done)this.emit('change')
 }
 bind(){
   const k=this.kind,q=this.q,inputs=this.inputs
   this.shadowRoot.addEventListener('change',e=>e.stopPropagation())
   this.shadowRoot.addEventListener('input',e=>e.stopPropagation())
   if(k==='progress'){
     const rail=inputs[0]
     rail.onpointerdown=()=>{
       if(this.running){this.running=false;this.sync()}
     }
     rail.oninput=()=>this.commit(rail.value,false)
     rail.onchange=()=>{
       this.emit('change')
       if(this.n===100)this.emit('finish')
     }
     q('.start').onclick=()=>{
       if(this.n===100){
         this.value=0
         this.art.reset()
         this.emit('input')
       }
       this.started=true
       this.running=!this.running
       this.sync();this.paint();this.emit('change')
     }
   }
   if(k==='night')q('.switch').onclick=()=>this.commit(1-this.n)
   if(k==='takes'){
     q('.less').onclick=()=>this.commit(this.n-1)
     q('.more').onclick=()=>this.commit(this.n+1)
   }
   if(k==='rating')inputs.forEach(el=>el.oninput=()=>this.commit(el.value))
   if(k==='send'){
     const handle=q('.pull')
     const drag=e=>{
       if(this.drag?.id!==e.pointerId)return
       const u=(e.clientY-this.drag.y)/this.scene.clientHeight
       this.drag.moved||=Math.abs(u)>.045
       this.pull=clamp(u/.42)
       this.sync();this.paint()
     }
     const release=(e,cancel)=>{
       if(this.drag?.id!==e.pointerId)return
       const fire=!cancel&&(!this.drag.moved||this.pull>=.68)
       this.pull=0;this.drag=null
       if(fire)this.send()
       else {this.sync();this.paint()}
     }
     handle.onpointerdown=e=>{
       if(this.drag||e.button!==0)return
       this.drag={id:e.pointerId,y:e.clientY,moved:false};handle.setPointerCapture(e.pointerId)
     }
     handle.onpointermove=drag
     handle.onpointerup=e=>release(e,false)
     handle.onpointercancel=handle.onlostpointercapture=e=>release(e,true)
     handle.onclick=e=>{if(e.detail===0)this.send()}
   }
   if(k==='agent')q('select').onchange=e=>{
     if(this.job)this.emit('cancel')
     this.commit(e.target.value)
   }
   if(k==='agent')q('.start').onclick=()=>{
     if(!this.job){this.start();return}
     this.job.paused=!this.job.paused
     this.state(this.job.paused?'paused':phase(this.job.elapsed))
   }
   if(k==='volume'){
     inputs[0].oninput=()=>this.commit(inputs[0].value,false)
     inputs[0].onchange=()=>this.emit('change')
     q('.listen').onclick=async()=>{
       if(this.roaring){this.audio.pause();this.roaring=false;this.sync();return}
       const a=this.audio??=new Audio(path('../art/volume/roar.mp3'))
       a.onended=()=>{this.roaring=false;this.sync()}
       a.volume=this.n/100;a.currentTime=0
       try{await a.play();this.roaring=true;this.sync();this.art.react()}
       catch{this.roaring=false;this.output.textContent='Audio unavailable'}
     }
   }
   if(k==='trim'){
     const bar=q('.strip')
     const move=(i,v)=>this.commit(i?[this.a,clamp(v,this.a+1,30)]:[clamp(v,0,this.b-1),this.b],false)
     inputs.forEach((el,i)=>{
       el.oninput=()=>move(i,+el.value)
       el.onchange=()=>this.emit('change')
       el.onfocus=el.onblur=()=>this.paint()
     })
     let active=null,original
     const point=e=>{const r=bar.getBoundingClientRect();return clamp(((e.clientX-r.left)/r.width*352-12)/328)*30}
     bar.onpointerdown=e=>{
       if(active||e.button!==0)return
       const x=point(e),i=x<(this.a+this.b)/2?0:1
       active={id:e.pointerId,i};original=this.value;bar.setPointerCapture(e.pointerId)
       inputs[i].focus({preventScroll:true});move(i,Math.round(x))
     }
     bar.onpointermove=e=>{if(active?.id===e.pointerId)move(active.i,Math.round(point(e)))}
     bar.onlostpointercapture=e=>{if(e.pointerId===active?.id){active=null;if(this.value!==original)this.emit('change')}}
   }
 }
 send(){
   this.sentAt=this.now
   this.value=1;this.art.react();this.emit('input');this.emit('change');this.emit('send')
   this.paint()
 }
 start(){
   this.job={elapsed:0,paused:false}
   this.emit('start')
   if(this.value==='loading'){
     // Starting a run from a held Loading pose changes the button, not the value.
     this.changedAt=this.time
     this.sync()
   }else this.state('loading')
 }
 soundState(){
   this.sfx.play(({loading:'pickup',thinking:'tick',working:'flap',writing:'tick',done:'done'})[this.value]||'return',
     {rate:this.value==='writing'?1.28:1})
 }
 state(value){
   if(this.value===value)return
   this._value=value;this.changedAt=this.time;this.soundState()
   this.sync();this.art.react();this.emit('input');this.emit('change')
 }
 _advance(dt){
   this.now+=dt;this.time+=dt*this.P.tempo
   if(this.kind==='send'&&this.n&&this.now-this.sentAt>1.42)this.value=0
   if(this.job&&!this.job.paused){
     this.job.elapsed+=dt
     const current=phase(this.job.elapsed)
     if(current==='done')this.job=null
     this.state(current)
     if(current==='done')this.emit('finish')
   }
   if(this.running){
     this.position=Math.min(100,this.position+dt*12.5)
     const n=Math.floor(this.position)
     if(n!==this.n){
       const prev=this.value
       this.n=n;this._value=String(n)
       if(n===100)this.running=false
       this.sync();this.art.react(prev);this.emit('input')
       if(n===100){this.emit('change');this.emit('finish')}
     }
   }
   this.art.step(Math.min(.1,dt)*this.P.tempo)
 }
 paint(){if(this.loaded){if(this.still)this.art.step(0);this.art.draw();this.dirty=false}}
 play(){
   if(this.frame)return
   let last=performance.now(),drawn=-100
   const tick=t=>{
     const dt=Math.max(0,(t-last)/1000);last=t
     this._advance(dt)
     if(this.staticFrame!==this.still){
       this.staticFrame=this.still;this.dirty=true
       if(this.still)this.art.reset()
     }
     if(this.visible!==false&&(this.dirty||(!this.still&&t-drawn>=1000/36))){this.paint();drawn=t}
     this.frame=requestAnimationFrame(tick)
   }
   this.frame=requestAnimationFrame(tick)
 }
 pause(){cancelAnimationFrame(this.frame);this.frame=0}
}
customElements.define(TAG,TAG==='kaiju-send'&&BlackoutDuels?BlackoutDuels.flight(Miniature,KaijuInk,asset):class extends Miniature{})
})()
