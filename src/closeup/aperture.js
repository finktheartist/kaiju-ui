// Aperture V7, seen from straight above. Twenty-one miniatures stand in two
// rings around the hatchling: tanks and rocket trucks on the road, buildings
// in the lots behind them. Turning the dial turns the suit. Every stop it
// passes takes one more target, and turning back puts them up again.
const stops=[1.4,1.6,1.8,2,2.2,2.5,2.8,3.2,3.5,4,4.5,5,5.6,6.3,7.1,8,9,10,11,13,14,16]
const bearing=i=>-157.5+15*i
class Ring extends Scene{
 W=768;H=526
 files=['arena','targets','wrecks','overhead']
 markup='<div class="dial" tabindex="0" role="slider" aria-labelledby="title" aria-valuemin="1.4" aria-valuemax="16"></div><output></output><p class="count"></p><div class="keys"><button type="button" aria-label="Open aperture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg></button><button type="button" aria-label="Close aperture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16"/></svg></button></div>'
 bind(){
   this.palette=KaijuEffects.emitter(this,this.g).palette
   this.dial=this.q('.dial');this.label=this.q('output');this.tally=this.q('.count')
   this.sites=Array.from({length:21},(_,n)=>{
     const k=n+1,a=bearing(k)*PI/180,car=k%2===1,r=car?162:213
     return {k,a,car,kind:car?(k%4===1?0:1):2+(k/2-1)%4,x:264+r*sin(a),y:263-r*cos(a)}
   })
   let drag=null
   const turn=e=>{
     if(!drag)return
     const b=this.dial.getBoundingClientRect()
     const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
     if(hypot(x,y)<b.width*.07)return
     const theta=atan2(x,-y)*180/PI
     // The gap at the bottom of the ring is a dead zone, so a drag
     // across it cannot jump from one end of the scale to the other.
     if(abs(theta)>169)return
     this.select(round((clamp(theta,-157.5,157.5)+157.5)/15),true)
   }
   this.dial.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     this.dial.setPointerCapture(e.pointerId);this.dial.focus({preventScroll:true})
     drag={index:this.index};turn(e)
   }
   this.dial.onpointermove=turn
   this.dial.onlostpointercapture=()=>{if(drag&&drag.index!==this.index)this.emit('change');drag=null}
   this.dial.onkeydown=e=>{
     const step={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,Home:-25,End:25,PageUp:3,PageDown:-3}[e.key]
     if(step){e.preventDefault();this.select(this.index+step,true,true)}
   }
   this.shadowRoot.querySelectorAll('.keys button').forEach((b,i)=>b.onclick=()=>this.select(this.index+(i?1:-1),true,true))
 }
 get value(){return stops[this.index]}
 set value(v){
   const far=i=>abs(stops[i]-Number(v))
   this.index=stops.reduce((best,_,i)=>far(i)<far(best)?i:best,0)
   this.settle();this.sync();this.paint()
 }
 reset(){
   this.fired=-50;this.mark=null
   this.value=this.getAttribute('value')||4
 }
 // Put every miniature in the state the value implies, without a show.
 settle(){
   this.heading=bearing(this.index)
   for(const s of this.sites){s.down=s.k<=this.index;s.at=s.up=-50}
 }
 select(i,notify=false,done=false){
   const index=clamp(i,0,stops.length-1)
   if(index===this.index)return
   if(notify)this.sfx.play(index>this.index?'beam':'tick',{rate:1.12+index*.017,gap:76})
   this.index=index
   if(this.still)this.settle()
   this.sync()
   if(notify)this.emit('input')
   if(done)this.emit('change')
   this.paint()
 }
 sync(){
   const stop=stops[this.index]
   this.internals.setFormValue(String(stop))
   this.dial.setAttribute('aria-valuenow',stop)
   this.dial.setAttribute('aria-valuetext','f/'+stop+', '+this.index+' of 21 targets down')
   this.label.textContent='f/'+stop
   this.tally.textContent=this.index+' / 21 down'
   this.dirty=true
 }
 tick(dt){
   if(this.still){this.settle();return}
   const goal=bearing(this.index),gap=goal-this.heading
   const step=clamp(abs(gap)*7,80,520)*dt
   this.heading=abs(gap)<=step?goal:this.heading+Math.sign(gap)*step
   for(const s of this.sites){
     const at=bearing(s.k),want=s.k<=this.index
     if(want&&!s.down&&this.heading>=at-2){s.down=true;s.at=this.fired=this.now;this.mark=s}
     if(!want&&s.down&&this.heading<=at-6){s.down=false;s.up=this.now}
   }
 }
 draw(g,t){
   const still=this.still,{smoke,fire}=this.palette
   const shot=still?9:this.now-this.fired
   const shake=still?0:sin(shot*70)*exp(-11*shot)*3
   g.translate(shake*.6,shake)
   g.drawImage(this.arena,6,5,516,516)
   const cell=(img,s,size,alpha,scale=1)=>{
     if(alpha<=.004)return
     g.save();g.translate(s.x,s.y)
     if(s.car)g.rotate(s.a+PI)
     g.globalAlpha=alpha
     const w=size*scale
     g.drawImage(img,s.kind*320,0,320,320,-w/2,-w/2,w,w)
     g.restore()
   }
   for(const s of this.sites){
     const age=this.now-s.at,back=this.now-s.up
     const size=s.car?112:120
     // A contact shadow keeps each model on the ground plate.
     const shade=g.createRadialGradient(s.x+3,s.y+6,6,s.x+3,s.y+6,s.car?38:52)
     shade.addColorStop(0,'#1b1611d0');shade.addColorStop(1,'#1b161100')
     g.fillStyle=shade;g.fillRect(s.x-56,s.y-56,118,124)
     cell(this.wrecks,s,size,s.down?1:1-ease(back,0,.22))
     const rise=s.down||still?1:1+.2*sin(PI*clamp(back/.36))*(1-clamp(back/.36))
     cell(this.targets,s,size,s.down?1-ease(age,0,.1):ease(back,0,.16),rise)
   }
   // The suit. Its shadow, then the loop of breathing frames turned to face
   // the stop. A hit kicks it back along its own spine.
   const pool=g.createRadialGradient(268,270,24,268,270,128)
   pool.addColorStop(0,'#120c08c9');pool.addColorStop(.6,'#150d0870');pool.addColorStop(1,'#150d0800')
   g.fillStyle=pool;g.fillRect(136,138,264,264)
   const turn=this.heading*PI/180,size=258
   const kick=still?0:exp(-9*shot)*wave(shot,0,.03,.05,.4)
   const frame=still?0:floor(t*11)%25
   g.save();g.translate(264,263);g.rotate(turn)
   g.drawImage(this.overhead,frame%5*512+1,floor(frame/5)*512+1,510,510,-size/2,-size*.512+9*kick,size,size)
   g.restore()
   const eyes=[-1,1].map(side=>{
     const x=side*74*size/512,y=-100*size/512+9*kick
     return [264+x*cos(turn)-y*sin(turn),263+x*sin(turn)+y*cos(turn)]
   })
   for(const s of this.sites){
     if(!s.down&&this.now-s.up>.6)continue
     const {x,y,k}=s,age=this.now-s.at,back=this.now-s.up
     g.save()
     if(!s.down){
       // Rebuilt. A ring of plaster dust rolls off the lot.
       for(let j=0;j<6;j++){
         const r=16+34*ease(back,0,.5)
         g.globalAlpha=.5*(1-ease(back,.1,.6))
         g.drawImage(smoke[j%5],x-r+back*70*cos(j*1.05),y-r+back*70*sin(j*1.05),r*2,r*2)
       }
       g.restore();continue
     }
     if(still){
       g.globalAlpha=.75;glow(g,x,y+3,17,'#f14811')
       g.drawImage(fire[k%32],x-8,y-12,16,19)
       g.restore();continue
     }
     if(age<.95)impact(g,x,y,age*1.35,40,k)
     // A fireball first, then small flames that leave the wreck in view.
     const heat=ease(age,.04,.3)*(1-.5*ease(age,1.1,4.2))
     const burst=1-ease(age,.5,2.4)
     for(let j=0;j<4;j++){
       const h=(t*.5+j/4+k*.41)%1,r=11+25*h
       g.globalAlpha=.52*sin(PI*h)*ease(age,.1,.5)
       g.drawImage(smoke[(k+j)%5],x+sin(k+1)*h*20+sin(j*3)*7-r,y-52*h-r,r*2,r*2)
     }
     g.globalAlpha=heat
     glow(g,x,y+4,17+34*burst,'#f14811')
     for(let j=0;j<3;j++){
       const big=j===1?1:burst
       if(big<.05)continue
       const h=(13+rand(j+k)*8+sin(t*6+j*4+k)*3+26*burst)*this.P.flames*big
       const w=14+13*burst
       g.drawImage(fire[floor(t*23+j*9+k)%32],x-w/2+(j-1)*9+7*sin(k*2.1),y+7-h+4*rand(j+k*3),w,h)
     }
     for(let j=0;j<5;j++){
       const u=(t*.87+rand(j+k))%1
       circle(g,x+30*(rand(j+k+5)-.5)+sin(t*4+j)*6*u,y+6-u*46,1.6*(1-u),j%2?'#ff702a':'#ffd268')
     }
     g.restore()
   }
   // Two beams, one from each eye, held for a fifth of a second per target.
   const hot=still||!this.mark?0:1-ease(shot,.1,.24)
   g.save();g.globalCompositeOperation='lighter';g.lineCap='round'
   for(const [x,y] of eyes){
     if(hot>0){
       const {x:X,y:Y}=this.mark
       const flick=.8+.2*sin(t*90)
       for(const [w,color] of [[9,'rgba(255,42,12,'+.35*hot+')'],[4.6,'rgba(255,96,40,'+.8*hot+')'],[1.8,'rgba(255,246,214,'+hot+')']]){
         g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w*flick;g.stroke()
       }
     }
     g.globalAlpha=still?.7:.55+.45*hot
     glow(g,x,y,5+9*hot,'#ff3a14')
   }
   g.restore()
 }
}
customElements.define(TAG,Ring)
})()
