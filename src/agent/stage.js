// Puppet exposure sheets run from pose 0 to 24. Each character has its own
// centre of mass and settling time. Never seek the UI back to match a pose.
(()=>{
const {cos,sin,PI,abs,sqrt,min,max,exp,floor}=Math
const clamp=x=>min(1,max(0,x))
const random=i=>{const f=sin(883.55*i+1.624)*27927;return f-floor(f)}
function disc(g,x,y,r,c,fill=true){
 g.beginPath();g.arc(x,y,r,0,2*PI)
 if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.stroke()}
}
function line(g,x,y,X,Y,c,w=1){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
}
function light(g,x,y,r,c){
 const q=g.createRadialGradient(x,y,0,x,y,r)
 q.addColorStop(0,c);q.addColorStop(1,'transparent')
 g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)
}
const spring=(point,target,k,d,dt)=>{
 const steps=Math.ceil(dt*105)
 for(let i=0;i<steps;i++){
   point.v+=(k*(target-point.x)-d*point.v)*dt/steps
   point.x+=point.v*dt/steps
 }
}
const X=n=>12+n*328/30
const ink='#181713',cream='#fff6dc'
class Stage{
 constructor(host,url){
   this.c=host
   this.g=host.q('.scene canvas').getContext('2d');this.g.scale(3,3)
   const assets=host.kind==='send'?['back','front','poses']:['poses']
   if(host.kind==='progress')assets.push('grip','squint','blink')
   const actions=['loading','thinking','working','writing']
   if(host.kind==='agent')assets.push(...actions)
   if(host.kind==='volume'){
     this.level=host.q('.level canvas').getContext('2d');this.level.scale(3,3)
   }
   if(host.kind==='trim'){
     this.strip=host.q('.strip canvas').getContext('2d');this.strip.scale(3,3)
   }
   const all=assets.map(name=>{
     const img=this[name]=new Image()
     return new Promise((resolve,reject)=>{
       img.onload=resolve;img.onerror=reject;img.src=asset(actions.includes(name)?url.slice(0,-1)+'-'+name+'/poses.webp':url+name+'.webp')
     })
   })
   this.district=new KaijuDistrict(host,this.g)
   this.fx=this.district.fx
   this.ready=Promise.all([...all,this.district.ready])
 }
 targets(){
   const c=this.c
   switch(c.kind){
    case 'progress':return [c.position/100]
    case 'send':return [c.drag?c.pull:c.now-c.sentAt<.15?1:0]
    case 'volume':return [c.n/100]
    case 'agent':return [{idle:.16,loading:.32,thinking:.44,working:.78,writing:.56,paused:.3,done:.98,error:.02}[c.value]]
    case 'takes':return [0,1,2,3,4].map(i=>+(i<c.n))
    case 'trim':return [c.a/30,c.b/30]
    case 'night':return [c.n]
    case 'rating':return [(c.n-1)/4]
   }
 }
 reset(){
   this.points=this.targets().map(x=>({x,v:0}))
   this.event=-50;this.word=''
   this.district.reset()
 }
 react(prev){
   if(this.c.still)return
   const {kind:k,time:t,n}=this.c
   if(k==='progress'){
     if(n===100){
       this.district.finishLoad()
       this.event=t;this.word='ドカン'
     }else if(prev==='100'){
       this.district.reset();this.event=-50;this.word=''
     }
     return
   }
   this.district.react(prev)
   if(k==='volume'&&prev!==undefined&&t-this.event<1.15)return
   if(k==='agent'&&this.c.value!=='done')return
   if(k==='trim'&&t-this.event<.83)return
   this.event=t
   this.word={night:n?'バリッ':'カチッ',rating:n===5?'ドーン':'カチッ',trim:'カシャッ',takes:n>+prev?'ドン':'カチッ',send:'ガタン',agent:'カチッ',volume:'ゴゴゴ'}[k]
 }
 step(dt){
   const c=this.c,targets=this.targets()
   this.points.forEach((p,i)=>{
     if(c.still){p.x=targets[i];p.v=0;return}
     const up=targets[i]>p.x
     if(c.kind==='takes'&&up&&p.x===0&&c.time-this.event<.062)return
     const [k,d]=c.kind==='send'?[155,15]:c.kind==='trim'?[204,21]:c.kind==='takes'?[up?143:230,up?14:22]:c.kind==='night'?[64,10]:[84,13]
     spring(p,targets[i],k,d,dt)
   })

 }
 puppet(x,y,width,q,mirror=false,roll=0,film=this.poses){
   const g=this.g,w=width*this.c.P.scale,h=w*320/440
   g.save();g.translate(x,y);g.rotate(roll);if(mirror)g.scale(-1,1)
   const frame=clamp(q)*24,f=floor(frame)
   const copy=i=>g.drawImage(film,i%5*440,floor(i/5)*320,440,320,-w/2,-h/2,w,h)
   // Hold the exposed frame in the fast part of a gesture. Dissolve adjacent
   // poses only during slow breathing, where a single frame jump is visible.
   const lag=frame-f
   if(lag>.04&&lag<.96&&abs(this.points[0].v)<.23){
     copy(f);g.globalAlpha=lag;copy(f+1)
   }else copy(Math.round(frame))
   g.restore()
 }
 draw(){
   const c=this.c,g=this.g,t=c.still?0:c.time,red=c.P.accent
   const {x:q,v}=this.points[0]
   const breath=c.still?0:sin(t*2.2+.38*sin(t*1.03))
   const age=c.still?100:t-this.event
   const bump=age<1.3?sin(13*age)*exp(-4.3*age):0
   g.clearRect(0,0,352,g.canvas.height/3)
   if(c.kind==='send')g.drawImage(this.back,0,0,352,150)
   else this.district.backdrop(q)
   if(c.kind==='night'){
     const n=clamp(q)

     const x=109+134*n,y=70-36*sin(n*PI)
     disc(g,x,y,34,red)
     g.save();g.globalAlpha=n;disc(g,x,y,34,cream);light(g,x,y,63,'#fff6d657');g.restore()
     this.puppet(176+(n-.5)*22,86+breath*2.7-14*n-3*bump,200+23*n,.08+.83*q+.055*breath+.04*sin(t*4.9),false,.026*breath+.03*v)

   }
   if(c.kind==='rating'){
     disc(g,173,78,56,red)
     // The lion rises up from a stone plinth, with the shoulders under the mane.
     disc(g,175,134,39,'#191916')
     this.puppet(174+21*(q-.5),91+1.7*breath-17*q-5*bump,198,.07+.84*q+.04*breath+.15*bump,false,.022*breath)
     for(let i=0;i<c.n;i++){
       const x=91+43*i+sin(i+t)*3,y=126+4*sin(2*i+t*1.54)
       light(g,x,y,24,'#ff6220ae');disc(g,x,y,2.8,red);disc(g,x,y,1.4,cream)
     }
   }
   if(c.kind==='progress')this.loader(g,t,q,breath,bump)
   if(c.kind==='send'){
     for(let i=0;i<26;i++){
       const x=22+random(i)*207+sin(t+i)*4,y=149-((random(6+i)*145+t*(5+random(9+i)*22))%145)
       g.lineWidth=.7;disc(g,x,y,.77+random(71+i)*3,'#ffffff99',false)
     }
     const since=c.now-c.sentAt
     const strike=c.still?0:since<.55?sin(since*PI/.55)**2:0
     const pull=c.drag?c.pull:clamp(q)
     const x=242+sin(2.32*t)*2.4*(1-pull)+v*.55
     const y=24+pull*55
     this.puppet(143+31*q+35*strike+3*sin(t*1.6),73+21*q+breath*2,229,.11+q*.8+.048*breath-.5*strike,false,.027*breath-.037*v)
     this.district.foreground(t,q)
     g.drawImage(this.front,0,0,352,150)
     KaijuProps.rope(g,x,y,x-242)
     // The cord passes over a small pulley in a bracket on the overhead wire.
     for(let i=0;i<2;i++){
       g.save();g.beginPath();g.moveTo(167+i*8,0)
       g.quadraticCurveTo(251,15+i*8,325-i*20,0)
       g.strokeStyle=ink;g.lineWidth=.82;g.stroke();g.restore()
     }
     disc(g,242,9.2,6.3,ink);disc(g,242,9.2,4.8,'#bda782')
     disc(g,242,9.2,3.8,ink);disc(g,242,9.2,1.7,cream)
     if(!c.still&&since<1.05){
       const u=clamp(since/.91)
       g.save();g.translate(236+123*u,95-66*sin(u*PI*.87));g.rotate(-.6+.85*u);g.globalAlpha=clamp((1-u)*7)
       g.fillStyle=cream;g.fillRect(-14,-9,28,18);g.strokeStyle=ink;g.lineWidth=1.7;g.strokeRect(-14,-9,28,18)
       line(g,-14,-9,0,2,ink,1.6);line(g,0,2,14,-9,ink,1.6);disc(g,0,1,3,red);g.restore()
     }
   }
   if(c.kind==='agent'){
     this.agent(g,t,q,breath,bump)
   }
   if(c.kind==='volume'){
     disc(g,176,73,58,red)
     const sound=c.roaring?q*(.5+.5*sin(t*22)):0
     this.puppet(176,92+2.4*breath-4*q-4*sound,231,.01+.93*q+.039*breath+.11*sound,false,.016*breath+.045*v)
     if(q>.1)for(const d of [-1,1])for(let j=0;j<6;j++){
       const a=(j-2.5)*.213,x=176+d*88*cos(a),y=74+79*sin(a)
       const span=(j%2?33:23)*(q+.28*sound)
       g.fillStyle=j%2?ink:red;g.beginPath()
       g.moveTo(x,y);g.lineTo(x+d*span,y+sin(a)*span);g.lineTo(x+d*span,y+sin(a)*span+4);g.fill()
     }
     const l=this.level,knob=23+306*(c.n/100)
     l.clearRect(0,0,352,53)
     line(l,11,31,341,31,'#38270f66',7)
     line(l,11,29,341,29,ink,6)
     line(l,11,28,knob,28,red,3)
     line(l,11,32,341,32,'#a28e69',1.15)
     for(let i=0;i<=40;i++){
       const x=23+i*7.65
       line(l,x,19,x,i%5===0?7:14,x<knob?red:ink,i%5===0?2:1.1)
     }
     KaijuProps.dial(l,knob,28,22.5,c.n/100)
   }
   if(c.kind==='takes'){
     disc(g,173,75,43,red)
     // The surviving brood slides together. A new hatchling arrives at the
     // edge, looks back at the others and settles into its place.
     const count=this.points.reduce((a,p)=>a+clamp(p.x),0)
     const gap=min(84,307/max(1,count))
     for(let i=0;i<5;i++){
       const p=this.points[i],phase=t*(1.8+i*.18)+i*3.88
       if(p.x<.002)continue
       const xx=176+(i-(count-1)*.5)*gap
       const yy=211-(92+7*(1-i%2))*p.x+sin(phase)*3
       const look=.5+.38*sin(phase*.78+cos(phase*.38))-.11*p.v
       this.puppet(xx,yy,min(162,gap*1.62),look,i%2===1,.03*p.v+.055*cos(phase))
     }
   }
   if(c.kind==='trim'){
     const b=this.points[1]
     disc(g,176,77,46,red)
     for(const [j,p] of this.points.entries()){
       const dir=j?-1:1
       const span=max(85,(b.x-q)*328+6)
       const center=max(38+span*.5,min(314-span*.5,X((b.x+q)*15)))
       const px=center-dir*.5*span
       const phase=t*2.25+j*2.6
       this.puppet(max(38,min(314,px)),94+sin(phase)*3-8*min(1,abs(p.v)),178,.3+.18*sin(phase)+min(.65,abs(p.v)),j===1,.045*sin(phase)+.081*p.v)
     }
     this.drawStrip()
   }
   if(c.kind!=='send'&&c.kind!=='progress')this.district.foreground(t,q)
   if(this.word&&age<1.18){
     const right=c.kind==='takes'||c.kind==='rating'
     KaijuInk.burst(g,this.word,right?252:17,34,24,-.2,age,'#fa3920')
   }
 }
 loader(g,t,q,breath,bump){
   const c=this.c,p=c.position/100,red=c.P.accent,x=22+308*p
   const step=c.still?0:Math.abs(Math.sin(PI*p*12))
   // Its shoulders have a shorter reach than the handle. Keep the fingers
   // on the leading edge while the head and gaze catch up with the drag.
   const face=82+188*p+clamp((q-p)*2+.5)*13-6.5
   const pull=c.still?0:max(-1,min(1,this.points[0].v))
   const weight=c.running?step*3:0
   disc(g,177,71,61,red)
   const turn=clamp(q+.014*breath)
   const beat=t%11.3
   const blink=min(abs(beat-3.25),abs(beat-7.86),abs(beat-8.21))
   const film=blink<.047?this.blink:blink<.103?this.squint:this.poses
   g.save()
   g.beginPath();g.rect(0,0,352,150);g.clip()
   this.puppet(face,79+breath*1.34-weight-7*bump,223,turn,false,pull*.053+breath*.013-.066*bump,film)
   g.restore()
   this.district.foreground(t,q)
   const y=165
   // Black enamel frame with an inset bank of twenty illuminated segments.
   const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
   rect(0,147,352,3,ink)
   rect(1,153,350,26,'#4b311e42')
   rect(0,151,352,25,ink)
   rect(2,153,348,21,'#625340')
   rect(2,153,348,1,'#d3ba8b')
   rect(3,154,346,19,'#241f17')
   rect(4,155,344,17,'#120f0b')
   for(let j=0;j<20;j++){
     const left=6+j*17.1,lit=clamp(p*20-j)
     rect(left,156,15.1,14.5,'#c2bbab')
     rect(left,156,15.1,2,'#918976')
     rect(left,169,15.1,1.5,'#ebe3ce')
     if(lit>0){
       const w=15.1*lit
       rect(left,156,w,14.5,red)
       rect(left,156,w,2,'#fe7941')
       rect(left,168.5,w,2,'#861e10')
     }
   }
   // Overshoot the hand by one pixel under load, without displacing the
   // native range input. The claw crosses the skyline/track boundary.
   g.save();g.translate(x,y);g.rotate(.05*pull)
   g.shadowColor='#2812028f';g.shadowBlur=6;g.shadowOffsetY=4
   g.drawImage(KaijuProps.image('sliderGrip'),-15,-24,30,46)
   g.shadowColor='transparent'
   g.drawImage(this.grip,-23.5,-51+.82*breath,47,47)
   g.restore()
   if(!c.still&&c.running){
     const st=(t*3.5)%1
     for(let i=0;i<3;i++){
       const u=(st+i/3)%1
       line(g,x-13-u*16,y-6-u*10,x-18-u*16,y-9-u*10,'#fc9528',1.6*(1-u))
     }
   }
 }
 agent(g,t,q,breath,bump){
   const c=this.c,state=c.value,red=c.P.accent
   const u=c.still?.34:Math.max(0,t-c.changedAt)
   const cycle=period=>c.still?.28:(u/period)%1
   disc(g,192,80,53,red)
   if(state==='loading'){
     const progress=c.job?clamp(c.job.elapsed/1.65):cycle(2.45)
     this.puppet(176,95+4*cos(2*PI*cycle(1.25)),203,cycle(1.25),false,0,this.loading)
     // Successive bulbs on the broadcast array wind toward the top.
     for(let j=0;j<14;j++){
       const a=PI*(1.08+.84*j/13)
       const x=176+69*cos(a),y=91+69*sin(a)
       disc(g,x,y,3.6,ink)
       disc(g,x,y,2.55,j/14<=progress?'#ffe6a2':'#645c50')
       if(j/14<=progress)light(g,x,y,6,'#ff8d1c99')
     }
   }else if(state==='thinking'){
     const phase=cycle(2.55),a=phase*2*PI,shift=sin(a+.35)
     const x=176+22*shift,y=70+3*cos(a)
     const beam=176+146*shift
     g.save();g.beginPath();g.moveTo(x,y);g.lineTo(beam-29,145);g.lineTo(beam+29,145)
     g.fillStyle='#fffbe19c';g.fill();g.restore()
     this.puppet(176,92+breath*2,210,phase,false,.025*breath,this.thinking)
     light(g,x,y,17,'#ffebac88')
   }else if(state==='working'){
     const phase=cycle(.69),power=sin(2*PI*phase)
     const lunge=c.still?0:23*exp(-(((t-this.district.last-.17)/.18)**2))
     this.puppet(176+lunge+3*power,74-4*power,218,phase,false,.042*power,this.working)
     for(const side of [-1,1])for(let i=0;i<4;i++){
       const k=cycle(.48),x=176+side*(72+i*5)
       line(g,x,105-22*k-6*i,x+side*6,95-22*k-6*i,'#28231bbb',1.3)
     }
   }else if(state==='writing'){
     this.puppet(165,81+breath,222,cycle(.78),false,.015*breath,this.writing)
     // A paper roll advances one line at a time as the pincers write.
     const x=198,y=91,advance=c.still?2.7:(u*1.67)%4
     g.save();g.translate(x,y);g.rotate(-.055)
     g.fillStyle='#1d1712';g.fillRect(-2,-2,65,51)
     g.fillStyle='#ffefd0';g.fillRect(0,0,61,48)
     for(let row=0;row<4;row++){
       const frac=clamp(advance-row)
       line(g,5,10+9*row,55,10+9*row,'#bcb291',.62)
       for(let j=0;j<12*frac;j++)line(g,5+j*4,8+9*row,8+j*4,7+9*row+sin(row*12+j*8),ink,1.65)
     }
     const tip=6+47*(advance%1),v=8+floor(advance)*9
     line(g,tip,v,tip+12,v-18,ink,5);line(g,tip+1,v-2,tip+13,v-20,'#f5ae36',2.5)
     disc(g,tip+13,v-20,2.5,red);g.restore()
   }else{
     const shake=state==='error'&&!c.still?2.5*sin(u*42)*exp(-u*1.6):0
     const wave=state==='paused'?0:breath
     this.puppet(176+shake,97-18*q+wave*1.7-4*bump,208,q+.03*wave,false,.021*wave)
     if(state!=='idle'){
       const x=238,y=54
       disc(g,x,y,16,ink);disc(g,x,y,14,state==='error'?red:cream)
       if(state==='paused')for(const j of [-3,3])line(g,x+j,y-6,x+j,y+6,ink,3.4)
       if(state==='done'){line(g,x-8,y,x-2,y+6,red,3.3);line(g,x-3,y+6,x+8,y-6,red,3.3)}
       if(state==='error'){line(g,x,y-8,x,y+2,cream,3.6);disc(g,x,y+7,2,cream)}
     }
   }
 }
 drawStrip(){
   const g=this.strip,c=this.c,x=X(c.a),X2=X(c.b),red=c.P.accent
   g.clearRect(0,0,352,42)
   g.fillStyle='#958f84';g.fillRect(0,5,352,30)
   g.fillStyle=ink;g.fillRect(x,5,X2-x,30)
   for(let i=0;i<32;i++){
     const u=X(i)
     g.fillStyle=cream;g.fillRect(u-2,7,4,3);g.fillRect(u-2,30,4,3)
     g.fillStyle=i>=c.a&&i<c.b?'#645f57':'#beb8ae';g.fillRect(u+1,12,8.93,16)
   }
   for(let i=0;i<2;i++){
     const u=i?X2:x
     const w=17
     const edge=i?min(330,max(u-11,(x+X2)/2+1)):max(0,min(u-11,(x+X2)/2-23))
     g.drawImage(KaijuProps.image('sliderGrip'),edge+1,0,w+3,42)
     if(c.inputs[i].matches(':focus-visible')){g.lineWidth=2;g.strokeStyle=red;g.strokeRect(edge-1,1,w+7,40)}
   }
 }
}
KaijuStage=Stage
})()
