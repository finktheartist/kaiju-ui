// The claws are the same pair that pries the accordion open.
function grasp(g,grip,x,y,a,w,f){
 g.save();g.translate(x,y);g.rotate(a)
 const shadow=g.createRadialGradient(0,0,0,0,0,w*.394)
 shadow.addColorStop(0,'#170d07c4');shadow.addColorStop(1,'#10070000')
 g.fillStyle=shadow;g.fillRect(-w/2,-w/2,w,w)
 strip(g,grip,round(clamp(f)*8),316,242,-w/2,-w*.38,w)
 g.restore()
}
// Each keystroke changes the clearance. The claws pull back into the
// opening just before the two heavy leaves meet. This is a visual demo.
class Vault extends Scene{
 W=768;H=526
 files=['doors','peek','grip']
 markup='<output aria-live="polite" for="trial"></output><div class="plate"><div class="well"><input id="trial" type="password" placeholder="Try a made-up password" aria-labelledby="title" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="160"><button type="button" aria-label="Show password" aria-controls="trial" aria-pressed="false"><svg viewBox="0 0 40 32" aria-hidden="true"><path d="M2 16 Q19 -10 38 16 Q19 42 2 16Z"/><circle cx="20" cy="16" r="6"/><path class="stroke" d="M6 2L34 30"/></svg></button></div></div>'
 bind(){
   this.label=this.q('output')
   this.toggle=this.q('button')
   this.input.oninput=()=>{this.typed=this.now;this.sync();this.emit('input');this.paint()}
   this.input.onchange=()=>this.emit('change')
   this.toggle.onpointerdown=e=>e.preventDefault()
   this.toggle.onclick=()=>{
     this.sfx.play('tick',{group:'key'})
     const open=this.input.type==='password'
     const {selectionStart:a,selectionEnd:b}=this.input
     this.input.type=open?'text':'password'
     this.input.setSelectionRange(a,b)
     this.toggle.setAttribute('aria-pressed',open)
     this.flash=this.now;this.paint()
   }
   this.section.onpointermove=e=>{
     const b=this.section.getBoundingClientRect()
     this.lookAt=clamp((e.clientX-b.left)/b.width)
   }
   this.section.onpointerleave=()=>{this.lookAt=null}
 }
 reset(){
   this.input.type='password';this.input.value=''
   this.toggle.setAttribute('aria-pressed','false')
   this.typed=this.flash=this.hit=-40;this.gap=92;this.speed=0
   this.aim=.46;this.lookAt=null;this.bolts=this.stop=0
 }
 get value(){return this.input.value}
 sync(){
   this.internals.setFormValue(null)
   const v=this.value,n=Array.from(v).length
   const kinds=[/[a-z]/,/[A-Z]/,/\d/,/[^A-Za-z0-9]/].filter(re=>re.test(v)).length
   const score=min(n/10,(min(n,19)+min(7,new Set(v).size)+2*kinds)/24)
   this.target=score>=1?0:92-55*score
   const word=!n?'Demo only':score<.48?'Weak':score<.78?'Fair':score<1?'Good':'Strong'
   if(this.label.textContent!==word)this.label.textContent=word
   this.stop=score>=1?3:score>=.78?2:score>=.48?1:0
   if(this.still){this.gap=this.target;this.bolts=this.stop}
   this.dirty=true
 }
 tick(dt){
   // Substep the spring so that a paste and a slow frame behave alike.
   if(this.still){this.gap=this.target;this.speed=0;this.bolts=this.stop;return}
   this.bolts+=clamp(this.stop-this.bolts,-dt*9,dt*6.6)
   // A paste can cross all three detents in one frame. Leave the eye
   // room to retreat while the two outside bolts slide across first.
   const next=this.stop===3&&this.bolts<2.12?39:this.target
   for(let time=dt;time>0;time-=.008){
     const step=min(.008,time)
     this.speed+=((next-this.gap)*223-this.speed*21)*step
     this.gap+=this.speed*step
     if(this.gap<=0&&this.speed<0){
       if(this.speed< -6)this.hit=this.now
       this.speed=this.gap=0
     }
   }
   const follow=clamp(.14+(this.input.selectionStart||0)*.064)
   const gaze=this.now-this.flash<.7?.9:this.now-this.typed<1.1?follow:this.lookAt??.48+.25*sin(this.now*2)
   this.aim=mix(this.aim,gaze,1-exp(-dt*11))
 }
 draw(g,t){
   const jolt=this.still?0:sin((t-this.hit)*74)*exp(-14*(t-this.hit))*6
   const f=this.still?0:wave(t-this.flash,0,.13,.21,.52)
   const breath=sin(t*2.61)
   const gap=max(0,this.gap+ease(this.gap,42,100)*(2*breath+5*f))
   const a=384-gap,b=384+gap
   g.translate(0,jolt)
   if(gap>.01){
     g.save();g.beginPath();g.rect(a-3,81,2*gap+6,432);g.clip()
     g.fillStyle='#0e0c09';g.fillRect(a-5,75,2*gap+10,449)
     const frame=round(24*this.aim)
     // The folds of rubber continue into the darkness behind the hands.
     const u=frame%7*400,v=floor(frame/7)*400
     g.save()
     for(let i=0;i<4;i++){
       g.globalAlpha=.42-.087*i
       g.drawImage(this.peek,u+67,v+316,266,76,217,268+51*i,334,103)
     }
     g.restore()
     const w=clamp(gap*1.18+111,112,235)+f*20
     const blink=this.still?0:wave(t%5.79,3.61,3.69,3.7,3.86)
     g.translate(384+(this.aim-.5)*18,212+4*breath+13*(1-ease(gap,0,50)))
     g.scale(1,1-.97*blink)
     strip(g,this.peek,frame,400,400,-w/2,-w/2,w)
     g.restore()
     for(const side of [-1,1]){
       const x=384+gap*side
       const shade=g.createLinearGradient(x,0,x-side*min(gap,34),0)
       shade.addColorStop(0,'#0b0807e6');shade.addColorStop(1,'#100b0800')
       g.fillStyle=shade;g.fillRect(x,81,-side*min(gap,34),419)
     }
   }
   // Fixed riveted jambs. The leaves and red crossbars slide behind them.
   const draw=(x,X,to)=>g.drawImage(this.doors,x/768*this.doors.width,0,(X-x)/768*this.doors.width,this.doors.height,to,69,X-x,454)
   draw(0,89,0);draw(679,768,679)
   draw(87+gap,384,87);draw(384,681-gap,b)
   // Borrow the enamel and bevel from each bar to extend it with the
   // same highlights as the mounting points, top, bottom, then center.
   for(const [index,top] of [65,233,150].entries()){
     const f=ease(this.bolts,index,index+.87)
     if(!f)continue
     const span=(2*gap+28)*f
     const x=index===1?b+14-span:a-14
     const y=top+69
     g.fillStyle='#190f0bc4';g.fillRect(x,y+4,span,27)
     g.drawImage(this.doors,264/768*this.doors.width,top/454*this.doors.height,
       114/768*this.doors.width,26/454*this.doors.height,x,y,span,26)
   }
   // Metal escutcheon, sampled from the same stamped steel as the door.
   g.save()
   const rim=new Path2D('M91 337H677L697 357V451L678 470H90L71 451V357Z')
   g.translate(0,5);g.fillStyle='#190e08aa';g.fill(rim)
   g.translate(0,-5);g.clip(rim)
   for(let k=0;k<2;k++){
     g.save()
     if(k){g.translate(768,0);g.scale(-1,1)}
     g.drawImage(this.doors,240,651,440,189,70,336,315,136);g.restore()
   }
   g.strokeStyle='#ead5ba';g.lineWidth=4;g.stroke(rim)
   for(const x of [88,680])for(const y of [355,451]){
     g.drawImage(this.doors,142,61,58,58,x-10,y-10,20,20)
   }
   g.restore()
   if(gap>1){
     const grab=ease(gap,10,45)
     const curl=clamp(.83+.17*sin(2.4*t)-.36*wave(t-this.typed,0,.09,.13,.29))
     for(const side of [-1,1]){
       g.save();g.translate(384+(gap+13*grab)*side,306+side*4+sin(t*2+side)*3)
       g.scale(grab,grab)
       grasp(g,this.grip,0,0,-side*PI/2+.09,121,curl)
       g.restore()
     }
   }
 }
}
// Password V6. The hatchling starts outside the vault. Each keystroke
// calls a tracer from one of the two helicopters, and the hit drives it
// back through the doorway. A strong phrase shuts the leaves and throws
// three clasps across the seam. The text still stays out of form data.
class Siege extends Vault{
 files=['doors','peek','grip','approach','miniatures']
 reset(){
   super.reset()
   this.gap=this.target=132
   this.depth=this.far=0
   this.shots=[];this.due=null;this.salvo=0;this.side=1
   this.fired=this.struck=this.shut=this.sealed=-40;this.strong=false
 }
 sync(){
   this.internals.setFormValue(null)
   const v=this.value,n=Array.from(v).length
   const kinds=[/[a-z]/,/[A-Z]/,/\d/,/[^A-Za-z0-9]/].filter(re=>re.test(v)).length
   const score=min(n/10,(min(n,19)+min(7,new Set(v).size)+2*kinds)/24)
   const word=!n?'Demo only':score<.48?'Weak':score<.78?'Fair':score<1?'Good':'Strong'
   if(this.label.textContent!==word)this.label.textContent=word
   const plan={
     target:score>=1?0:mix(132,40,ease(score,.4,1)),
     far:!n?0:score>=1?1:.18+.72*score,
     stop:score>=1?3:0
   }
   // Only the strength transition and mechanical movement have a voice.
   // Background volleys never play sounds. No key or field contents enter the mix.
   if(this.strong!==!!plan.stop){
     this.strong=!!plan.stop
     this.sfx.stop('bolt')
     this.sfx.play(this.strong?(this.still?'lock':'slide'):'unlock')
   }else if(!this.strong&&n)this.sfx.play('tick',{group:'key',gap:85,level:.68})
   if(this.still||plan.far<=this.far){
     // Backspace takes effect at once. The creature pushes its way out.
     Object.assign(this,plan);this.due=null
   }else{
     // A stronger phrase lands with the tracer, about a quarter second on.
     this.due={...plan,at:this.now+.27};this.fire()
   }
   if(this.still){this.gap=this.target;this.depth=this.far;this.bolts=this.stop}
   this.dirty=true
 }
 fire(){
   this.shots.push({t:this.now,dir:this.side,seed:this.salvo++})
   this.side=-this.side;this.fired=this.now
 }
 tick(dt){
   if(this.still){this.gap=this.target;this.speed=0;this.depth=this.far;this.bolts=this.stop;return}
   if(this.due&&this.now>=this.due.at){
     const {target,far,stop}=this.due
     Object.assign(this,{target,far,stop});this.due=null
   }
   // Covering fire pins a half-shut door. An empty field draws a
   // warning shot now and then. A locked vault needs none.
   const pace=this.far>=1?0:this.far>0?.64:2.4
   if(pace&&this.now-this.fired>pace)this.fire()
   for(const shot of this.shots){
     if(!shot.hit&&this.now-shot.t>=.27){shot.hit=true;this.struck=this.now}
   }
   this.shots=this.shots.filter(shot=>this.now-shot.t<.56)
   this.depth+=(this.far-this.depth)*(1-exp(-dt*(this.far>this.depth?6.4:3)))
   for(let time=dt;time>0;time-=.008){
     const step=min(.008,time)
     this.speed+=((this.target-this.gap)*223-this.speed*21)*step
     this.gap+=this.speed*step
     if(this.gap<=0&&this.speed<0){
       if(this.speed< -6)this.hit=this.shut=this.now
       this.speed=this.gap=0
     }
   }
   const closed=this.stop===3&&this.gap<=.01
   if(!closed)this.sealed=-40
   else if(this.sealed<0){this.sealed=this.now;this.sfx.play('door')}
   const before=this.bolts
   this.bolts=closed?clamp((this.now-this.sealed)*4.6,0,3):max(0,this.bolts-dt*9)
   if(closed)for(let k=0;k<3;k++){
     if(before<k+.62&&this.bolts>=k+.62)this.sfx.play('lock',{group:'bolt',rate:.96+.05*k})
   }

   const follow=clamp(.14+(this.input.selectionStart||0)*.064)
   const gaze=this.now-this.flash<.7?.9:this.now-this.typed<1.1?follow:this.lookAt??.48+.25*sin(this.now*2)
   this.aim=mix(this.aim,gaze,1-exp(-dt*11))
 }
 draw(g,t){
   const still=this.still,d=this.depth
   const since=t-this.struck
   const recoil=still?0:wave(since,0,.06,.13,.5)
   const locked=this.bolts>=3
   // A muffled blow from inside every few seconds once the clasps are home.
   const knock=locked&&!still?(t-this.shut)%3.7-1.5:-1
   let jolt=still?0:sin((t-this.hit)*74)*exp(-14*(t-this.hit))*6
   if(knock>0)jolt+=sin(knock*66)*exp(-13*knock)*2.6
   // Seconds since each clasp landed.
   const landed=k=>still||this.sealed<0?-1:t-this.sealed-(k+.62)/4.6
   for(let k=0;k<3;k++){
     const age=landed(k)
     if(age>0&&age<.4)jolt+=sin(age*80)*exp(-18*age)*2.4
   }
   const f=still?0:wave(t-this.flash,0,.13,.21,.52)
   const breath=sin(t*2.61)
   const gap=max(0,this.gap+ease(this.gap,42,100)*(2*breath+5*f))
   const a=384-gap,b=384+gap
   const w=mix(486,300,ease(d,0,.9))+10*recoil,h=w*5/6
   const base=mix(470,404,d)
   const outside=d<.34
   const beast=()=>{
     const roar=clamp(.52+.44*sin(t*1.9)-.3*d)
     const n=recoil>.03?16+round(8*recoil):round(16*roar)
     const shake=still?0:sin(since*61)*exp(-9*since)*8
     const x=384+11+(this.aim-.5)*30*(1-d)+shake
     g.drawImage(this.approach,n%5*540+1,floor(n/5)*450+1,538,448,x-w/2,base-h+3*breath*(1-d),w,h)
   }
   g.translate(0,jolt)
   if(gap>.01){
     g.save();g.beginPath();g.rect(a-3,81,2*gap+6,432);g.clip()
     g.fillStyle='#0e0c09';g.fillRect(a-5,75,2*gap+10,449)
     if(!outside){
       beast()
       g.fillStyle='rgba(14,12,9,'+(.93*ease(d,.3,.86)).toFixed(3)+')'
       g.fillRect(a-5,75,2*gap+10,449)
     }
     const near=ease(d,.7,.9)
     if(near>0){
       // Deep in the dark only the eye and the folds around it catch light.
       const frame=round(24*this.aim)
       const u=frame%7*400,v=floor(frame/7)*400
       g.save()
       for(let i=0;i<4;i++){
         g.globalAlpha=(.42-.087*i)*near
         g.drawImage(this.peek,u+67,v+316,266,76,217,268+51*i,334,103)
       }
       g.restore()
       const size=clamp(gap*1.18+111,112,235)+f*20
       const blink=still?0:wave(t%5.79,3.61,3.69,3.7,3.86)
       g.globalAlpha=near
       g.translate(384+(this.aim-.5)*18,212+4*breath+13*(1-ease(gap,0,50)))
       g.scale(1,1-.97*blink)
       strip(g,this.peek,frame,400,400,-size/2,-size/2,size)
     }
     g.restore()
     for(const side of [-1,1]){
       const x=384+gap*side
       const shade=g.createLinearGradient(x,0,x-side*min(gap,34),0)
       shade.addColorStop(0,'#0b0807e6');shade.addColorStop(1,'#100b0800')
       g.fillStyle=shade;g.fillRect(x,81,-side*min(gap,34),419)
     }
   }
   const door=(x,X,to)=>g.drawImage(this.doors,x/768*this.doors.width,0,(X-x)/768*this.doors.width,this.doors.height,to,69,X-x,454)
   door(0,89,0);door(679,768,679)
   door(87+gap,384,87);door(384,681-gap,b)
   // The clasps reuse the stamped brackets that already carry the bars.
   // Top, bottom, then centre, each one landing with its own knock.
   for(const [k,y] of [147,315,232].entries()){
     const q=ease(this.bolts,k,k+.62)
     if(!q)continue
     const s=mix(1.9,1,q)
     g.save();g.translate(384,y);g.globalAlpha=q
     g.fillStyle='#190f0b99';g.fillRect(-23*s,-34*s+5,46*s,74*s)
     g.drawImage(this.doors,452,86,92,160,-22*s,-37*s,44*s,75*s)
     g.restore()
     const spark=landed(k)/.42
     if(spark>0&&spark<1){
       g.save();g.scale(768/352,768/352)
       impact(g,176,y*352/768,spark,9,k*3.1)
       g.restore()
     }
   }
   if(outside){
     const lit=1-ease(d,.1,.34)
     const pool=g.createRadialGradient(390,300,20,390,300,250)
     pool.addColorStop(0,'rgba(14,9,6,'+(.5*lit).toFixed(3)+')');pool.addColorStop(1,'rgba(14,9,6,0)')
     g.fillStyle=pool;g.fillRect(100,69,568,420)
     beast()
   }
   g.save()
   const rim=new Path2D('M91 337H677L697 357V451L678 470H90L71 451V357Z')
   g.translate(0,5);g.fillStyle='#190e08aa';g.fill(rim)
   g.translate(0,-5);g.clip(rim)
   for(let k=0;k<2;k++){
     g.save()
     if(k){g.translate(768,0);g.scale(-1,1)}
     g.drawImage(this.doors,240,651,440,189,70,336,315,136);g.restore()
   }
   g.strokeStyle='#ead5ba';g.lineWidth=4;g.stroke(rim)
   for(const x of [88,680])for(const y of [355,451]){
     g.drawImage(this.doors,142,61,58,58,x-10,y-10,20,20)
   }
   g.restore()
   const grab=ease(gap,10,45)*ease(d,.6,.8)
   if(grab>.01){
     const curl=clamp(.83+.17*sin(2.4*t)-.36*wave(t-this.typed,0,.09,.13,.29))
     for(const side of [-1,1]){
       g.save();g.translate(384+(gap+13*grab)*side,306+side*4+sin(t*2+side)*3)
       g.scale(grab,grab)
       grasp(g,this.grip,0,0,-side*PI/2+.09,121,curl)
       g.restore()
     }
   }
   // Helicopters, tracers and hits share the measure of the older sets:
   // a 352-unit frame, so every line weight matches the earlier battles.
   g.save();g.scale(768/352,768/352)
   const away=ease(this.bolts,2.2,3)
   for(const dir of [1,-1]){
     const lane=dir===1?0:1.9
     const shot=this.shots.findLast(s=>s.dir===dir)
     const kick=shot&&!still?3.4*exp(-9*(t-shot.t)/.5):0
     const x=176-dir*(131+9*away)+(still?0:3*sin(t*1.06+lane))-dir*kick
     const y=(dir===1?62:78)+(still?0:4*sin(t*2.6+lane))-6*away
     helicopter(g,this.miniatures,still?0:t,x,y,dir,66)
     if(still)continue
     for(const s of this.shots){
       if(s.dir!==dir)continue
       const X=(395-dir*34*(1-.5*d))*352/768,Y=(base-h*(.6+.13*sin(s.seed*2.4)))*352/768
       KaijuBattle.streak(g,x+dir*20,y+5,X,Y,(t-s.t)/.5,11+5*(1-d),s.seed+dir)
     }
   }
   g.restore()
   if(knock>0&&knock<1.15){
     KaijuInk.burst(g,'ドン',292+floor((t-this.shut)/3.7)%2*126,128,40,-.16,knock,'#dc301d')
   }
 }
}
customElements.define(TAG,Siege)
})()
