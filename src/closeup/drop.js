// File drop, fifth take. The car waits on the right, away from the monster.
// The mouth is shut until a drag begins, then it opens and the tongue comes
// out as the place to drop. A car left on the tongue is pulled in and eaten.
// Three photographed poses (shut, ajar, open) replace the rotated skull.
const jaw={
 lip:new Path2D('M300 0H1024V413L721 345L648 308L584 308L497 287L462 251L300 268Z'),
 teeth:new Path2D('M330 442L347 427L372 416L423 406L469 392L505 392L531 389L550 372L573 381L593 357L607 362L616 346L757 257L800 258V536H325Z'),
 tongue:new Path2D('M0 276H210L389 320L466 339Q520 324 617 356L600 373L548 373L451 399L343 426L327 453H0Z'),
 // The band teeth.sh cut the gaps from, a little wider.
 gaps:new Path2D('M340 421L345 418L370 407L422 397L468 383L530 380L548 363L592 348L620 335L628 398L594 403L551 415L501 428L451 441L401 453L353 466Z')
}
// The plates face left and this scene faces right. One transform carries
// every plate, clip path and tongue offset in the plates' own coordinates.
const SIZE=.9,EDGE=718,REST=95,AWAY=496
const HOME=[676,339]
const place=(x,y)=>[SIZE*(EDGE-x),512-SIZE*(512-y)]
// How far the tongue is drawn back, and how it settles onto the lower teeth
// as its thinner end arrives at the lip.
const drop=shift=>.13*shift*(1-ease(shift,170,AWAY))-25*ease(shift,170,AWAY)
class Tow extends KaijuDelivery.Delivery{
 constructor(c){
   super(c)
   this.at=[...HOME]
   const down=this.haul.onpointerdown
   this.haul.onpointerdown=e=>{
     down(e)
     if(!this.drag)return
     c.sfx.play('pickup')
     const [x,y]=this.point(e)
     this.grip=[this.at[0]-x,this.at[1]-y]
     this.glide=null
     c.over=true;c.dirty=true
   }
 }
 point(e){
   const r=this.c.section.getBoundingClientRect()
   return [(e.clientX-r.left)*768/r.width,(e.clientY-r.top)*512/r.height]
 }
 display(){
   super.display()
   const c=this.c,q=c.q
   q('.hint').textContent=this.failed?'Try again':this.busy?'Chomp!':this.done?(this.file?'Attached ✓':'Fed! Tap to replay'):this.file?'Drag car to attach':'Drag car to monster'
   q('.filename').textContent=this.file?(this.done?'↓ ':'')+this.file.name:''
   q('.filename').hidden=!this.file
   q('.filename').disabled=!this.done
   c.section.classList.toggle('loaded',!!this.file)
   if(this.done&&this.file&&c.shadowRoot.activeElement===this.haul)q('.filename').focus({preventScroll:true})
 }
 // The car goes where the pointer goes. A file dragged in from the desktop
 // has no grip, so the car rides under the pointer as that file.
 follow(e){
   const c=this.c,[px,py]=this.point(e),grip=this.drag?this.grip:[0,0]
   const x=clamp(px+grip[0],70,706),y=clamp(py+grip[1],42,468)
   const [sx,sy]=c.seat(REST)
   const hit=x>sx-170&&x<sx+118&&abs(y-sy)<96
   this.glide=null
   this.move(x,y,hit?-.066:.035,hit?SIZE:1)
   c.over=true
   this.hit=hit
   c.q('.hint').textContent=hit?'Release!':'Drop on the tongue'
   c.paint()
   return hit
 }
 move(x,y,angle=0,scale=1){
   this.at=[x,y]
   this.c.dirty=true
   this.car.style.transform='translate('+((x-HOME[0])/7.68)+'cqw,'+((y-HOME[1])/7.68)+'cqw) rotate('+angle+'rad) scale('+(-scale)+','+scale+')'
 }
 show(on){this.car.style.visibility=on?'':'hidden'}
 park(){
   const c=this.c,from=this.at,away=hypot(from[0]-HOME[0],from[1]-HOME[1])>2
   const fed=this.busy===false&&this.done&&!this.file&&this.eaten
   super.park()
   this.eaten=false
   this.at=[...HOME]
   this.show(true)
   if(c.still)return
   // A fresh car rolls in after a meal. A missed drop drives back.
   if(fed)this.glide={from:[HOME[0]+190,HOME[1]],start:c.now+.4,time:.5}
   else if(away)this.glide={from,start:c.now,time:.22}
   this.settle()
 }
 settle(){
   const run=this.glide
   if(!run)return
   const f=(this.c.now-run.start)/run.time
   this.show(f>=0)
   if(f>=1){this.glide=null;this.car.style.transform='';this.at=[...HOME];this.c.dirty=true;return}
   const k=ease(f)
   this.move(mix(run.from[0],HOME[0],k),mix(run.from[1],HOME[1],k))
 }
 feed(auto){
   if(this.busy)return
   const c=this.c
   // A desktop drop parks the car first. Start from where it was let go.
   this.from=auto?[...HOME]:this.glide?.from||this.at
   this.glide=null
   this.show(true)
   this.done=this.failed=false
   this.busy=true
   this.chewed=false;this.slurped=false
   if(!c.still)c.sfx.play(auto?'roll':'pickup')
   this.travel=c.still?0:auto?.78:.14
   this.auto=auto
   this.began=c.now
   this.pending=null
   this.request=new AbortController()
   c.over=true
   this.display()
   this.step()
 }
 step(){
   this.settle()
   if(!this.busy)return
   const c=this.c,elapsed=c.now-this.began,age=elapsed-this.travel
   if(age<0&&!c.still){
     // Wait for the tongue, then drive over and hop on.
     const f=ease(elapsed,this.auto?.3:0,this.travel),[sx,sy]=c.seat(REST)
     this.move(mix(this.from[0],sx,f),mix(this.from[1],sy,f)-(this.auto?24:7)*sin(PI*f),-.066*f,mix(1,SIZE,f))
     return
   }
   // Use the same local clock as the tongue and jaw, including interrupted drags.
   if(!this.slurped&&!c.still&&age>=.13){this.slurped=true;c.sfx.play('slurp')}
   if(!this.chewed&&(c.still||age>=.47)){this.chewed=true;c.sfx.play('bite')}
   if(this.pending===null){
     this.pending='waiting'
     this.show(false)
     this.pending='ok'
   }
   if((!c.still&&age<1.02)||this.pending==='waiting')return
   this.busy=false
   this.failed=this.pending==='error'
   this.done=!this.failed
   this.eaten=true
   this.park()
   if(this.done&&this.file){
     c.file=this.file
     c.sync();c.emit('input');c.emit('change')
   }
   this.status(this.file?'Attached locally':'Demo car eaten')
 }
}
class Gulp extends Scene{
 W=768;H=512
 files=['jaw','teeth','ajar','shut']
 markup=KaijuDelivery.markup.replace('<span class="filename"></span></button>','</button><button type="button" class="filename"></button>')+'<p class="hint"></p>'
 bind(){
   this.section.classList.add('gulp')
   this.delivery=new Tow(this)
   this.delivery.browse.classList.add('action')
   this.q('.filename').onclick=()=>{if(this.delivery.done)this.delivery.download()}
 }
 get value(){return this.file}
 reset(){this.mouth=0;this.reach=0;this.over=false;this.delivery.glide=null;this.delivery.clear(true)}
 get shift(){return AWAY-(AWAY-REST)*(1-(1-this.reach)**3)}
 // Where a car sits on the tongue, in scene coordinates.
 seat(shift=this.shift){return place(146+shift,347+drop(shift))}
 get age(){const d=this.delivery;return d.busy?this.now-d.began-d.travel:-1}
 tick(dt){
   const d=this.delivery
   d.step()
   const age=this.age
   if(age>=0){
     // The tongue takes the car in, then the jaws snap shut behind it.
     this.reach=this.still?0:clamp(1-(age-.1)/.3)
     if(age>=.42||this.still)this.over=false
   }
   if(this.still){
     this.mouth=this.over?1:0
     if(age<0)this.reach=this.mouth
     return
   }
   const before=this.mouth+this.reach
   if(this.over){
     this.mouth=min(1,this.mouth+dt/.13)
     if(this.mouth>=1&&age<0)this.reach=min(1,this.reach+dt/.26)
   }else{
     if(age<0)this.reach=max(0,this.reach-dt/.2)
     if(this.reach<=0)this.mouth=max(0,this.mouth-dt/.085)
   }
   if(before!==this.mouth+this.reach)this.dirty=true
 }
 draw(g,t){
   const d=this.delivery,age=this.age
   const chew=age>.62&&(age-.62)%.3<.075
   const pose=chew?'ajar':this.mouth<.3?'shut':this.mouth<.75?'ajar':'jaw'
   // The head dips as the jaws meet. It only ever tips forward, so the
   // neck never leaves the corner of the frame.
   const nod=this.still?0:.004*(1+sin(t*1.7))+.03*wave(age,.4,.5,.52,.78)+(chew?.008:0)
   const parked=d.car.style.visibility!=='hidden'&&age<0
   if(parked){
     const [x,y]=d.at,held=this.over&&!d.busy
     g.save();g.translate(x,y+26+(held?9:0));g.globalAlpha=held?.6:1
     BlackoutProps.ground(g,0,4,152,54,'fire')
     g.restore()
   }
   g.save()
   g.translate(0,512);g.rotate(nod);g.translate(0,-512)
   g.translate(0,512*(1-SIZE));g.scale(-SIZE,SIZE);g.translate(-EDGE,0)
   if(pose!=='jaw')g.drawImage(this[pose],0,0,736,512)
   else{
     const shift=this.shift,fall=drop(shift)
     // Throat, then the lower jaw, then the tongue passing over its teeth.
     g.beginPath();g.moveTo(456,241);g.quadraticCurveTo(490,292,459,350)
     g.quadraticCurveTo(452,398,404,414);g.lineTo(542,441);g.lineTo(722,359);g.lineTo(731,218);g.lineTo(496,212)
     g.closePath();g.fillStyle='#0d0906';g.fill()
     // The teeth plate has its dark gaps cut out (teeth.sh). Behind them the
     // tongue's underside fills the jaw, in shadow, so the gaps read as flesh.
     g.save();g.clip(jaw.gaps)
     g.fillStyle='#0d0906';g.fill(jaw.gaps)
     g.save();g.translate(shift,fall+20);g.clip(jaw.tongue);g.drawImage(this.jaw,0,0,768,512);g.restore()
     g.fillStyle='rgba(28,5,3,.45)';g.fill(jaw.gaps)
     g.restore()
     g.save();g.clip(jaw.teeth);g.drawImage(this.teeth,0,0,768,512);g.restore()
     g.save()
     g.beginPath()
     g.moveTo(0,244);g.lineTo(531,231);g.lineTo(612,357)
     g.lineTo(550,379);g.lineTo(502,388);g.lineTo(438,403)
     g.lineTo(341,429);g.lineTo(0,462);g.clip()
     g.save()
     g.translate(shift,fall);g.clip(jaw.tongue)
     g.drawImage(this.jaw,0,0,768,512)
     g.restore()
     if(age>=0){
       // The same car, now on the canvas so it can pass behind the teeth.
       g.translate(146+shift,347+fall);g.rotate(.066)
       g.drawImage(d.car,-81,-27,162,54)
     }
     g.restore()
     g.save();g.clip(jaw.lip);g.drawImage(this.jaw,0,0,768,512);g.restore()
   }
   g.restore()
   const idle=parked&&!this.over&&!d.glide&&!(d.done&&d.file)
   if(idle){
     g.save()
     g.lineWidth=4;g.strokeStyle='#161510';g.setLineDash([16,16])
     g.lineDashOffset=-((t*39)%32)
     g.beginPath();g.moveTo(578,343);g.lineTo(372,318);g.stroke()
     g.setLineDash([]);g.beginPath();g.moveTo(387,307);g.lineTo(371,318);g.lineTo(384,332);g.stroke()
     g.restore()
   }
   if(this.over&&!d.busy&&this.reach>.9){
     const [x,y]=this.seat()
     if(d.hit)glow(g,x,y-8,22,'#ffdb88')
   }
   if(age>=.47&&age<.95&&!this.still){
     const a=(age-.47)/.48
     g.save();g.globalAlpha=1-a
     for(let i=0;i<14;i++){
       const u=rand(i)*1.8-.95,r=30+150*a*rand(i+62)
       circle(g,338+r*cos(u),300+r*sin(u)+70*a*a,1.9+rand(i*2)*4,i%3?'#df3114':'#fff5e0')
     }
     g.restore()
   }
 }
}
customElements.define(TAG,Gulp)
})()
