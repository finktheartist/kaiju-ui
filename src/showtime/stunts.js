// All events are on the component clock. A fresh keypress never rewinds a
// collapsing roof. The two pagodas have different rigid-body simulations.
(()=>{
const {min,max,sin,cos,PI,exp,floor}=Math
const clamp=v=>min(1,max(0,v))
const ease=v=>clamp(v)**2*(3-2*clamp(v))
const noise=i=>{const v=sin(i*65.7+12.03)*44217;return v-floor(v)}
const {helicopter,glow}=KaijuBattle
function path(g,p,w,stroke){
 g.beginPath();for(const [x,y] of p)g.lineTo(x,y)
 g.lineWidth=w;g.strokeStyle=stroke;g.stroke()
}
function flare(g,x,y,r,color){
 if(r>.08)glow(g,x,y,r,color)
}
function wave(g,x,y,u,w,h){
 if(u<0||u>1)return
 g.save();g.translate(x,y)
 g.globalAlpha=(1-u)*.81
 g.beginPath();g.ellipse(0,0,w*u,h*u,0,0,2*PI)
 g.strokeStyle='#ffefd7';g.lineWidth=1.1+3*(1-u);g.stroke()
 g.strokeStyle='#402b22aa';g.lineWidth=.72;g.stroke()
 g.restore()
}
class Stunts{
 constructor(art){
   this.art=art
   this.c=art.c
   this.g=art.g
   if(this.c.kind!=='search')this.fx=KaijuEffects.emitter({P:{flames:.63}},art.g)
 }
 reset(){
   const c=this.c
   this.strength=c.strength||0
   this.events=[1,2,3,4].map(i=>i<=this.strength?-100:Infinity)
   this.rebuild=[-100,-100,-100,-100]
 }
 update(){
   const c=this.c
   if(c.kind!=='password'||this.strength===c.strength)return
   if(c.still){this.reset();return}
   // A pasted phrase can cross all four thresholds in one edit. Stagger
   // the two swings, and cancel any queued blow on a downward crossing.
   for(let i=this.strength;i<c.strength;i++){
     this.events[i]=i===3?max(c.now,this.events[2]+.94):c.now
     this.rebuild[i]=-100
   }
   for(let i=c.strength;i<this.strength;i++){
     if(c.now-this.events[i]>.32)this.rebuild[i]=c.now
     this.events[i]=Infinity
   }
   this.strength=c.strength
 }
 // Chips, roofing and splinters leave the contact point with angular
 // velocity. Stagger the release to follow the crumpling lower stories.
 chips(x,y,a,dir=0,r=1){
   if(a<0||a>1.7)return
   const g=this.g
   for(let j=0;j<33;j++){
     const t=a-noise(j+7)*.17
     if(t<0)continue
     const X=x+t*(dir*33+170*(noise(j)-.5))*r
     const Y=y-t*(43+83*noise(j+59))*r+179*t*t
     if(Y>151)continue
     g.save();g.translate(X,Y);g.rotate(j+t*(noise(j+110)*28-15))
     g.fillStyle=['#241d17','#635b51','#3f3e38','#ede8da'][j%4]
     const w=(1.3+6*noise(j+83))*r
     g.fillRect(-w/2,-1,w,(.97+2*noise(j+200))*r)
     g.fillStyle='#d4cfc2';g.fillRect(-w/2,-1,w,.44)
     g.restore()
   }
 }
 dust(x,y,a,r=1){
   if(a<0||a>2.73)return
   const g=this.g
   g.save()
   for(let i=0;i<21;i++){
     const u=(a-.32*noise(i+97))/2.4
     if(u<=0||u>=1)continue
     const d=(14+26*noise(i+3))*r*(.27+.97*ease(u*2.4))
     const X=x+(noise(i+18)-.5)*128*r*(1-exp(-5*u))
     const Y=y-(.2+.8*noise(i+84))*u*54*r
     g.globalAlpha=.39*ease(9*u)*(1-ease((u-.23)*1.32))
     g.drawImage(this.fx.palette.smoke[i%5],X-d,Y-d,2*d,2*d)
   }
   g.restore()
 }
 // Each shop has a separate roof slab. The eaves tip before the wall
 // falls in and settle out of level on the foundation.
 shop(x,h,age,dir){
   const g=this.g
   const drop=ease((age-.064)/.45),fall=ease((age-.03)/.42)
   const bounce=sin(clamp((age-.45)/.16)*PI)
   g.save();g.translate(x+dir*fall*4,151-drop*4)
   g.rotate(dir*(sin(fall*PI)*.32+.09*fall))
   const src=this.art.films.miniatures
   const hh=h*(1-.79*drop)
   g.drawImage(src,1,1058,411,156,-22,-hh*.47,44,hh*.47)
   g.translate(dir*fall*5,-(1-drop)*h*.47-3*bounce+2*drop)
   g.rotate(dir*(.68*sin(fall*PI)-.31*fall))
   g.drawImage(src,1,878,411,181,-22,-h*.54,44,h*.54)
   g.restore()
   this.chips(x,134,age,dir,.59)
   this.dust(x,143,age-.18,.64)
 }
 tower(side,t){
   const g=this.g,west=side<0,x=west?61:291
   const id=west?2:3
   const age=t-this.events[id]-.209
   const recovery=t-this.rebuild[id]
   const w=west?130:145,h=w*320/344
   const frame=(j,alpha)=>{
     g.save();g.globalAlpha=alpha
     g.translate(x,155)
     if(!west)g.scale(-1,1)
     g.drawImage(this.art.films[west?'west':'east'],j%8*344+1,floor(j/8)*320+1,342,318,-w/2,-h,w,h)
     g.restore()
   }
   if(recovery<.42){
     const u=ease(recovery/.42)
     frame(49,1-u);frame(0,u)
   }else frame(min(49,max(0,floor(age*24))),1)
   const hit=age-.06
   this.chips(x-side*17,88,hit,side,1.04)
   this.chips(x,102,age-.36,side,.83)
   this.dust(x-side*17,96,hit,.7)
   this.dust(x,137,age-.51,1.01)
   if(age>.78){
     const fire=age-.78
     this.fx.plume({x:x-side*10,y:148,id,height:32},fire)
     if(fire>2.9){
       const width=13+3*sin(t*3+id)
       g.save();g.globalAlpha=ease((fire-2.9)/1.4)*.95
       if(!this.c.still)g.drawImage(this.fx.palette.fire[floor(t*21+id)%32],x-width*.5,121,width,22)
       flare(g,x,136,12,'#ff7923b3')
       g.restore()
     }
   }
 }
 mountain(t,breath,pulse){
   const a=this.art,g=this.g,c=this.c
   const lift=clamp(a.points[0].x),power=clamp(a.points[1].x)
   const west=t-this.events[2],east=t-this.events[3]
   const left=west>=0&&west<.92
   const swing=left?west:east
   const strike=swing-.28
   const quake=strike<0||strike>1.3?0:exp(-4*strike)*sin(strike*45)
   const rumble=t-this.events[1]
   const recoil=c.still?0:a.points[0].v
   const w=193+38*power,y=91-10*power+1.8*breath+2.44*pulse
   g.save();g.translate(2.6*quake,-2.9*quake)
   if(!c.show&&swing>=0&&swing<.92){
     const j=Math.round(swing/.92*24)
     g.save();g.translate(176,y);g.scale(left?-1:1,1)
     g.drawImage(a.films.sweep,j%5*640+1,floor(j/5)*320+1,638,318,-w*320/440,-w*160/440,w*640/440,w*320/440)
     g.restore()
   }else a.suit('password',176, y,w,lift,.013*breath+.014*recoil+.041*pulse)
   this.tower(-1,t);this.tower(1,t)
   for(const side of [-1,1]){
     const age=side<0?west:east
     this.shop(176+side*77,32,rumble-(side<0?.075:.24),side)
     this.shop(176+side*101,25,age-.34,side)
     this.shop(176+side*161,27,age-.65,side)
     if(age<.65){
       const j=side<0?2:3
       const x=176+side*139,alarm=t-this.events[0]
       if(alarm>0&&alarm<4&&sin(alarm*11+j)>0)flare(g,x,123,6,'#ff501a')
     }
   }
   g.restore()
 }
 marquee(slot,x,age){
   const g=this.g
   if(age<.14||age>4.2)return
   const t=age-.14
   if(slot===0){
     // The first hatchling breathes down the row of roofs.
     if(t<1.04){
       for(let i=0;i<21;i++){
         const u=t-i*.032
         if(u<0||u>.39)continue
         const f=u/.39,px=x+10+74*f,py=105+16*f-12*sin(PI*f)+sin(i*6.17)*9
         const w=17+25*f
         g.save();g.translate(px+4,py);g.rotate(1.92+.22*cos(i))
         g.globalAlpha=.96*(1-ease((f-.79)*5))
         g.drawImage(this.fx.palette.fire[floor(26*t+i*3)%32],-w*.42,-w*.81,w*.84,w*1.48)
         g.restore()
       }
     }
     if(t>.33)this.fx.plume({x:x+76,y:139,id:1,height:27},(t-.33)*1.82)
   }else if(slot===1){
     // A pressure front ripples out from the middle throat.
     for(let i=0;i<3;i++)wave(g,x,94,(t-i*.135)/.71,224,99)
     for(const dir of [-1,1]){
       this.chips(x+dir*92,125,t-.29,dir,.76)
       this.dust(x+dir*137,139,t-.41,.81)
     }
   }else{
     // The last hatchling discharges through its crown into two rooftops.
     for(const [i,end] of [330,248,202].entries()){
       const v=t-i*.18
       if(v<0||v>.36)continue
       const pts=[]
       for(let j=0;j<=13;j++){
         const u=j/13
         pts.push([x+(end-x)*u+sin(PI*u)*(noise(j+floor(v*19)*23)-.5)*34,46+78*u-37*sin(u*PI)])
       }
       path(g,pts,6,'#4f96d0a6');path(g,pts,2,'#f5ffff')
       flare(g,x,46,14,'#9ff2ff');flare(g,end,124,23,'#a5eeff')
     }
     this.chips(246,123,t-.28,1,.74)
     this.dust(222,136,t-.52,.67)
   }
 }
 pursuit(t,age,gulp){
   const c=this.c,g=this.g
   const gust=age-.33
   const flight=gust<0?0:ease(gust/.69)-ease((gust-1.58)/1.55)
   const aim=c.over&&!c.delivery.busy
   const pursuit=clamp((c.gape-.07)*1.1)
   const x=47+13*sin(t*1.5)-15*gulp-101*flight+35*pursuit
   const y=38+sin(t*2.54)*8-20*flight-12*pursuit
   if(!flight&&!c.delivery.busy){
     const tx=aim?c.delivery.x:72+37*sin(t*1.74),ty=aim?min(157,c.delivery.y):149
     const beam=g.createLinearGradient(x,y,tx,ty)
     beam.addColorStop(0,'#fff8dcf0');beam.addColorStop(1,'#ffd17026')
     g.fillStyle=beam;g.beginPath();g.moveTo(x+10,y+5)
     g.lineTo(tx-24,ty);g.lineTo(tx+24,ty);g.fill()
   }
   helicopter(g,this.art.films.miniatures,t,x,y,1,53,.87*flight)
   // The swallowed coupe sets off a belch. A parked bus pitches up and
   // rolls down the block while the pilot scrambles out of its path.
   const hop=gust<.24?0:clamp((gust-.24)/.76)
   const bounce=4*hop*(1-hop)
   const bus=297+62*ease(hop)-62*ease((gust-1.8)/1.6)
   g.save();g.translate(bus,149-41*bounce);g.rotate(.74*bounce)
   this.art.prop('bus',0,0,50,24,true)
   g.restore()
   if(gust>=0){
     this.dust(296,144,gust-.29,.91)
     this.dust(36,144,gust-.28,.7)
     if(gust<.9)KaijuInk.burst(g,'ドン',248,35,24,-.16,gust,'#dc301d')
   }
 }
}
BlackoutStunts=Stunts
})()
