// A fixed, worn instrument panel in front of a moving horizon. All artwork
// and scales are local to this miniature, including the flight indicators.
class Sortie{
 constructor(host,asset){
   this.c=host
   this.g=host.q('canvas').getContext('2d')
   this.g.scale(3,3)
   this.ready=loadArt(this,asset,['approach','locations','miniatures','cockpit']).then(()=>{
     const b=buffer(720,252)
     b.drawImage(this.locations,0,359,1536,332,0,0,720,179)
     const town=buffer(720,132)
     town.drawImage(this.locations,0,90,1536,267,0,0,720,132)
     town.globalCompositeOperation='destination-in'
     const haze=town.createLinearGradient(0,0,0,56)
     haze.addColorStop(0,'transparent');haze.addColorStop(1,'black')
     rect(town,0,0,720,132,haze)
     b.drawImage(town.canvas,0,120,720,132)
     b.globalCompositeOperation='destination-in'
     const fog=b.createLinearGradient(0,0,0,163)
     fog.addColorStop(0,'transparent');fog.addColorStop(.51,'#00000029');fog.addColorStop(1,'black')
     rect(b,0,0,720,252,fog)
     this.sky=b.canvas
   })
 }
 reset(){}
 draw(){
   const g=this.g,c=this.c,t=c.still?0:c.now
   const age=c.sent?t-c.sentAt:-1
   const bank=c.still?0:wave(age,.58,1.66,1.94,2.16)
   const drift=c.still?0:wave(age,.51,1.81,1.94,2.16)
   const travel=c.still?0:c.distance*(1-smooth(age,1.89,2.13))
   const drive=c.still?0:travel+.21*travel*travel
   const jiggle=c.still?0:(.5+travel*.47)*(.65*sin(t*3.52)+.38*sin(t*7.1))
   const impact=age>.34?sin((age-.34)*66)*exp(-6*(age-.34))*4.6:0
   const roll=bank*.83+.012*jiggle+.046*sin(drive*6.58)*travel
   g.clearRect(0,0,352,184)
   g.save()
   g.translate(176+impact,88+jiggle+impact*.5)
   g.rotate(-roll);g.translate(-176,-88)
   // A wide horizon and near buildings at successive camera depths. The
   // world keeps moving behind the fixed instrument panel through the bank.
   g.drawImage(this.sky,-184-112*drift,-48-8*drive,720,252)
   const mx=176-281*drift+7*sin(5*travel+1)*travel,my=79-1.4*drive
   circle(g,186-139*drift,66,54+drive*9,red)
   const recoil=smooth(age,.37,.68)*(1-smooth(age,1.61,2.3))
   const walk=t?sin(t*2.22)*2.2:0
   const fw=140+137*drive
   suit(g,this.approach,mx,my+walk+drive*30,fw,.06+.06*sin(t*2.12)+.61*travel+.33*recoil,false,.03*sin(t*2.16))
   if(c.sent&&!c.still){
     blast(g,mx-9,my,age-.35,1.1)
     blast(g,mx+20,my+12,age-.46,.81)
   }
   for(let j=12;j>=0;j--){
     const z=1.52+j*.67-drive*4.8
     if(z<.44)continue
     for(const dir of [-1,1]){
       const dz=z+(dir===1?.27:0),k=1.91/dz,h=52+rand(j+dir*13)*53
       const x=176+dir*(137+rand(j-31*dir)*38)*k-308*drift
       if(x>499||x< -144)continue
       const base=94+100*k
       prop(g,this.miniatures,j%4===1?'mast':'office',x,base,j%4===1?46*k:87*k,(h+(j%4===1?63:28))*k,dir===1)
       prop(g,this.miniatures,'house',x-dir*30*k,base+2,85*k,49*k,dir<0)
     }
   }
   // One short pair of luminous trails crosses the glass on completion.
   if(c.sent&&!c.still)for(const dir of [-1,1]){
     const u=age-(dir>0?.087:0)
     if(u<0||u>.65)continue
     const point=v=>[mx+dir*(10+162*(1-v)**1.7),my+66*(1-v)**1.5+dir*4]
     for(let j=0;j<19;j++){
       const p=(u-j*.013)/.36
       if(p<=0||p>=1)continue
       const [x,y]=point(p)
       puff(g,3,x,y,3+(1-p)*3+j*.35,.94-j/21)
     }
     if(u<.36){
       const p=u/.36,[x,y]=point(p),r=1-p*.81
       g.save();g.translate(x,y);g.scale(-dir*r,r);g.rotate(-.44)
       glow(g,-12,0,23,'#ff6014')
       paint(g,'M-32 0 L-9 -3 L-5 0 L-9 3Z','#ffbe38')
       paint(g,'M-20 0 L-9 -2 L-6 0 L-9 2Z','#ffffc9')
       paint(g,'M-9 -3 L5 -3 L13 0 L5 3 L-9 3Z','#f2ede1',ink,1)
       rect(g,3,-3,3,6,red);g.restore()
     }
   }
   g.restore()
   // Clear the shot behind a bank of cloud instead of rewinding the turn
   // across the monster the pilot just passed.
   if(!c.still&&age>1.45&&age<2.52){
     const fog=wave(age,1.45,1.9,2.17,2.52)
     g.save()
     g.globalAlpha=fog
     rect(g,0,0,352,184,'#e9e6de')
     for(let j=0;j<16;j++){
       const x=(rand(j+3)*546+(2.52-age)*390)%546-97
       puff(g,3,x,17+112*rand(j),67+44*rand(j*5),.8)
     }
     g.restore()
   }
   // Erase the sky against the paper like the other Blackout vignettes.
   g.save();g.globalCompositeOperation='destination-in'
   const m=g.createLinearGradient(0,0,0,46)
   m.addColorStop(0,'transparent');m.addColorStop(.37,'#000d');m.addColorStop(1,'black')
   rect(g,0,0,352,184,m)
   const edge=g.createLinearGradient(0,0,352,0)
   edge.addColorStop(0,'transparent');edge.addColorStop(.094,'black');edge.addColorStop(.906,'black');edge.addColorStop(1,'transparent')
   rect(g,0,0,352,184,edge);g.restore()
   g.drawImage(this.cockpit,0,0,352,184)
   // Rotate only the glass inside the bezels. The hardware stays attached
   // to the pilot while the center horizon moves with the skyline.
   for(const [x,y,r,angle] of [[177.7,162,16,-roll],[130.5,162,12.7,travel*1.05+jiggle*.04],[224.3,162,13.1,travel*.87-.25*roll]]){
     g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,tau);g.clip();g.rotate(angle)
     g.drawImage(this.cockpit,-x,-y,352,184);g.restore()
   }
   for(let i=0;i<9;i++){
     const x=153.9+5.65*i
     if(i<round(c.progress*9))glow(g,x,126.3,5,'#ff4016ab')
     else circle(g,x,126.3,2.4,'#1b110fc9')
   }
 }
}
const holdTime=1.65
unit.flight=(Miniature,lettering,asset)=>class Flight extends Miniature{
 connectedCallback(){
   if(!this.scene){
     this.shadowRoot.innerHTML=`<style>${sheet('style.css')}</style>
       <style>
       .flight{display:block;position:relative;width:100%;padding:0;touch-action:none;-webkit-touch-callout:none;user-select:none;color:var(--ink)}
       .flight:hover{color:var(--ink)}
       .flight:active:not(:disabled){translate:none}
       .scene,.row,.label{display:block}
       .row{display:flex;width:100%;height:clamp(56px,15cqw,71px);justify-content:space-between}
       .label{display:flex;margin-right:auto;justify-content:flex-start;flex:1}
       .trigger{display:grid;isolation:isolate;overflow:hidden;position:relative;place-items:center;transform:skew(-7deg);margin-right:3px;height:clamp(38px,10cqw,48px);min-width:4.25em;padding:0 1.1em;background:var(--ink);color:var(--paper);font-size:.83em;letter-spacing:.035em;text-transform:uppercase}
       .trigger:before{content:'';position:absolute;inset:0;z-index:-1;transform:scaleX(var(--fill,0));transform-origin:0; background:var(--red)}
       .flight:hover .trigger{box-shadow:inset 0 -3px var(--red)}
       .flight[data-active] .trigger{translate:0 1px}
       .percent{font-size:1.08em;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--red)}
       .percent:empty{display:none}
       </style>
       <button type="button" class="flight" aria-label="Hold to send" aria-describedby="help">
        <span class="scene"><canvas width="1056" height="552" aria-hidden="true"></canvas></span>
        <span class="row"><span class="label">Send</span><span class="percent"></span><span class="trigger">Hold</span></span>
       </button>
       <span class="plain" id="help">Hold for 1.65 seconds. Release early to cancel. Keyboard users can hold Space or Enter.</span>
       <span class="plain" role="status"></span>`
     this.q=s=>this.shadowRoot.querySelector(s)
     this.scene=this.q('.scene')
     this.control=this.q('button')
     this.trigger=this.q('.trigger')
     this.output=this.q('.percent')
     this.notice=this.q('[role=status]')
     lettering.set(this.q('.label'))
     this.art=new Sortie(this,asset)
     this.formResetCallback()
     this.ready=this.art.ready.then(()=>{this.loaded=true;this.paint()})
     const el=this.control
     el.onpointerdown=e=>{
       if(e.button!==0||!e.isPrimary||!this.begin(e.pointerId))return
       el.setPointerCapture(e.pointerId)
     }
     el.onpointermove=e=>{
       if(this.held!==e.pointerId)return
       const b=el.getBoundingClientRect()
       if(e.clientX<b.left-5||e.clientX>b.right+5||e.clientY<b.top-5||e.clientY>b.bottom+5)this.cancel()
     }
     el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(this.held===e.pointerId)this.cancel()}
     el.oncontextmenu=e=>e.preventDefault()
     el.onkeydown=e=>{
       if(e.key==='Escape'){this.cancel();return}
       if(![' ','Enter'].includes(e.key))return
       e.preventDefault()
       if(!e.repeat)this.begin(e.key)
     }
     el.onkeyup=e=>{if(this.held===e.key){e.preventDefault();this.cancel()}}
     // Assistive technology activates a button without a pointer sequence.
     // Two deliberate activations arm and confirm it without a timed hold.
     el.onclick=e=>{
       if(e.detail||this.sent||this.held!=null||this.now-this.released<.12)return
       if(this.armed>this.now)this.send()
       else {this.armed=this.now+4;this.notice.textContent='Activate again to send';this.sync()}
     }
     this.blur=()=>this.cancel()
     el.onblur=this.blur
     this.visibility=new IntersectionObserver(([e])=>{
       this.visible=e.isIntersecting
       if(!this.visible)this.cancel()
       else this.dirty=true
     })
   }
   this.visibility.observe(this)
   window.addEventListener('blur',this.blur)
   document.addEventListener('visibilitychange',this.blur)
   this.play()
 }
 disconnectedCallback(){
   window.removeEventListener('blur',this.blur)
   document.removeEventListener('visibilitychange',this.blur)
   this.cancel();super.disconnectedCallback()
 }
 formDisabledCallback(disabled){this.control.disabled=disabled;if(disabled)this.cancel()}
 formResetCallback(){
   this.sfx.reset()
   this.now=this.time=this.armed=0
   this.held=null;this.sent=false;this.sentAt=this.released=-90
   this.distance=this.progress=0
   this.notice.textContent=''
   this.value=0;this.paint()
 }
 begin(id){
   if(!this.loaded||this.sent||this.held!=null||this.control.disabled)return false
   this.sfx.play('jet')
   this.held=id;this.progress=0;this.armed=0;this.notice.textContent=''
   this.sync();return true
 }
 cancel(){
   this.armed=0
   if(this.held!=null&&!this.sent){
     this.sfx.play('return')
     this.progress=0;this.released=this.now
     this.notice.textContent='Cancelled'
   }
   this.held=null
   this.sync()
 }
 send(){
   if(this.sent)return
   this.sfx.play('sweep');this.impactPending=true
   this.sent=true;this.sentAt=this.now;this.held=null;this.armed=0
   this.distance=this.progress=1
   this.value=1
   this.notice.textContent='Sent'
   for(const type of ['input','change','send'])this.emit(type)
 }
 sync(){
   this.internals.setFormValue(this.value)
   const active=this.held!=null
   this.control.toggleAttribute('data-active',active)
   const label=this.sent?'Sent ✓':active?'Keep holding':this.armed>this.now?'Confirm':'Hold'
   const pct=active?floor(this.progress*100)+'%':''
   if(this.trigger.textContent!==label)this.trigger.textContent=label
   if(this.output.textContent!==pct)this.output.textContent=pct
   this.trigger.style.setProperty('--fill',this.progress)
   this.dirty=true
 }
 paint(){
   // The cockpit is driven by the button clock. The miniature base class
   // otherwise steps a puppet whenever reduced motion is enabled.
   if(this.loaded){this.art.draw();this.dirty=false}
 }
 _advance(dt){
   this.now+=dt;this.time+=dt
   if(this.sent){
     if(this.impactPending&&this.now-this.sentAt>=.35){
       this.impactPending=false
       if(this.now-this.sentAt<.65)this.sfx.play('blast')
     }
     if(this.now-this.sentAt>2.57){
       this.sent=false;this.progress=this.distance=0;this.value=0
     }
   }else if(this.held!=null){
     this.progress=clamp(this.progress+dt/holdTime)
     this.distance=max(this.progress,this.distance-dt*2.73)
     if(this.progress>=1)this.send()
     else this.sync()
   }else{
     this.distance=max(0,this.distance-dt*2.18)
     if(this.armed&&this.now>=this.armed){this.armed=0;this.sync()}
   }
 }
}
