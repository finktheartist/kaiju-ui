// The handles also set the two fighters' footing and their point of contact.
// Dragging several ticks in one gesture should wind up a single full strike.
unit.bridge=(Stage,asset)=>class Bridge extends Stage{
 constructor(host,url){
   super(host,url)
   if(host.kind==='trim')this.ready=Promise.all([this.ready,loadArt(this,asset,['breaker'])])
 }
 reset(){
   super.reset()
   this.swipe=null
 }
 react(prev){
   if(this.c.kind!=='trim')return super.react(prev)
   const c=this.c,t=c.time
   if(c.still)return
   const side=Number(prev.split(',')[0])===c.a?1:0
   const last=this.swipe
   if(!last||side!==last.side||t-last.start>.82){
     this.swipe={side,start:t,hit:false}
   }
 }
 step(dt){
   super.step(dt)
   const attack=this.swipe
   if(attack&&!attack.hit&&this.c.time-attack.start>=.295){
     attack.hit=true
     this.district.hit(clamp(floor((this.c.a+this.c.b)/20),0,2),0)
   }
 }
 draw(){
   const c=this.c
   if(c.kind!=='trim')return super.draw()
   const g=this.g,t=c.still?0:c.time
   const [left,right]=this.points
   const center=clamp(12+164*(left.x+right.x),114,238)
   const room=clamp((right.x-left.x)*140,48,121)
   const middle=clamp(center,room+43,309-room)
   const a=this.swipe&&!c.still?t-this.swipe.start:9
   const rightHit=this.swipe?.side===1
   const prep=wave(a,0,.14,.16,.3)
   const lunge=wave(a,.13,.318,.41,.9)
   const hit=wave(a,.292,.42,.46,1.02)
   const rebound=a-.31
   const shock=rebound>0?sin(rebound*48)*exp(-8*rebound):0
   const moving=c.still?0:1
   const phase=t*2.32+.32*sin(1.43*t)
   const rise=sin(phase)*moving
   const gap=max(room-39,0),advance=gap*lunge
   const first=middle-room+(rightHit?advance*.19-15*hit:advance*.81-10*prep+5*lunge)
   const second=middle+room-(rightHit?advance*.81-10*prep+6*lunge:advance*.19-15*hit)
   const px=clamp(first,31,238),cx=clamp(second,111,321)
   const contact=middle+(rightHit?-1:1)*gap*.31
   const shake=shock*4
   g.clearRect(0,0,352,150)
   g.save();g.translate(shake,abs(shake)*.54)
   this.district.backdrop(left.x)
   circle(g,middle,78,48,c.P.accent)
   // Keep the serpent rooted underwater as its neck snaps forward.
   const snake=()=>{
     const wind=rightHit?0:prep,strike=rightHit?0:lunge,stun=rightHit?hit:0
     this.puppet(px,87+rise*3-6*wind-6*strike+8*stun,178,.39+.11*rise+.48*strike-.25*wind-.36*stun,false,-.21*wind+.13*strike-.24*stun+.035*rise)
   }
   const crab=()=>{
     const wind=rightHit?prep:0,strike=rightHit?lunge:0,stun=rightHit?0:hit
     const bob=sin(phase*.86+.6)*moving
     suit(g,this.breaker,cx,86+bob*3+6*wind-12*strike+6*stun,157,.36+.055*bob+wind*.3+.64*strike-.34*stun,true,.12*wind-.08*strike+.23*stun+.025*bob)
   }
   if(rightHit){snake();crab()}else{crab();snake()}
   if(!c.still){
     for(const x of [px,cx])for(let j=0;j<9;j++){
       const u=(t*1.2+rand(j))%1
       puff(g,3,x+(rand(j*3)-.5)*84,123-u*(6+26*hit)+u*u*7,5+12*u,.66*(1-u))
     }
   }
   this.district.foreground(t,left.x)
   sparks(g,contact,67,rebound,.84,rightHit)
   if(rebound>=0&&rebound<.58){
     const side=rightHit?-1:1
     for(let i=0;i<19;i++){
       const u=rebound-.08*rand(i)
       if(u<0)continue
       const x=contact+side*(12+rand(99+i)*81)*u,y=132-(113+rand(i)*102)*u+382*u*u
       circle(g,x,y,1.4*(1-u),'#fffcf2')
     }
   }
   g.restore()
   this.drawStrip()
 }
}
