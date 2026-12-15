// The scenic plates are fixed. Each breakaway has its own clock, so a second
// gesture can hit another span while the pieces from the first are falling.
(()=>{
const {abs,cos,sin,sqrt,floor,max,min,exp,PI}=Math
const clamp=x=>max(0,min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const random=i=>{const u=sin(122*i+6.23)*47662.11;return u-floor(u)}
const script="kit/"
function load(name){
 const image=new Image()
 const ready=new Promise((resolve,reject)=>{
   image.onload=resolve;image.onerror=reject
   image.src=assetURL('../art/'+name+'.webp',script).href
 })
 return {image,ready}
}
const sheet=load('miniatures'),photo=load('locations')
const cells={
 office:[20,63,383,439],mast:[505,3,242,498],temple:[907,5,285,497],
 fire:[6,562,403,216],heli:[418,558,412,202],sub:[847,528,397,256],
 shop:[1,878,411,336],bridge:[416,930,425,236],bus:[845,939,408,207]
}
const districts={
 agent:[['mast',67,142,45,103],['mast',264,142,55,115],['office',325,143,42,49]],
 progress:[['office',26,146,43,62],['shop',56,147,36,28],['shop',294,146,43,33],['office',326,146,44,68]],
 volume:[['office',56,145,58,67],['office',297,145,56,69]],
 night:[['temple',71,148,54,94],['temple',285,148,41,72]],
 rating:[['temple',53,147,53,95],['shop',102,146,34,27],['shop',175,150,39,28],['shop',252,146,36,28],['temple',301,147,47,82]],
 trim:[['bridge',63,152,113,49],['bridge',176,152,113,49],['bridge',289,152,113,49]],
 takes:Array.from({length:5},(_,i)=>['shop',42+67*i,148,50,30]),
 send:[['sub',288,128,59,38]]
}
const plates={},sprites={}
const make=(w,h)=>{
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el.getContext('2d')
}
const ready=Promise.all([sheet.ready,photo.ready]).then(()=>{
 for(const [name,s] of Object.entries(cells)){
   const g=make(s[2],s[3])
   g.drawImage(sheet.image,...s,0,0,s[2],s[3]);sprites[name]=g.canvas
 }
})
function skyline(kind,night=false){
 const key=kind+(night?'Dark':'')
 if(plates[key])return plates[key]
 const g=make(1056,450)
 const [y,h,offset]=({agent:[2,357,0],volume:[2,357,280],progress:[2,357,171],trim:[696,326,180],night:[363,328,0],takes:[696,326,505],rating:[363,328,490]})[kind]
 const H=kind==='trim'?108:112,w=min(1536-offset,h*352/H)
 g.scale(3,3)
 if(night){
   // Continue the same sky luminance above the photographed skyline.
   g.fillStyle='#12151b';g.fillRect(0,0,352,150)
   g.globalAlpha=.55
   g.drawImage(photo.image,offset,y,w,2,0,0,352,150-H)
 }
 g.drawImage(photo.image,offset,y,w,h,0,150-H,352,H)
 g.globalAlpha=1
 if(night){
   g.fillStyle='#08091b50';g.fillRect(0,0,352,150)
   for(let i=0;i<95;i++){
     const x=random(i)*350,y=10+86*random(i+1.5)
     g.fillStyle='#fff6e7bb';g.fillRect(x,y,1,.82)
   }
 }
 g.globalCompositeOperation='destination-in'
 const mask=g.createLinearGradient(0,0,0,150)
 for(const [y,v] of (night?[[0,0],[.23,.65],[.52,1],[1,1]]:[[0,0],[.29,0],[.45,.31],[.61,.84],[.8,1],[1,1]]))mask.addColorStop(y,'rgba(0,0,0,'+v+')')
 g.fillStyle=mask;g.fillRect(0,0,352,150)
 const edges=g.createLinearGradient(0,0,352,0)
 for(const [x,c] of [[0,'#0000'],[.048,'#000'],[.954,'#000'],[1,'#0000']])edges.addColorStop(x,c)
 g.fillStyle=edges;g.fillRect(0,0,352,150)
 return plates[key]=g.canvas
}
function draw(g,kind,x,base,w,h,flip,angle=0){
 BlackoutProps.ground(g,x,base,w,h,kind)
 g.save();g.translate(x,base-h*.5);g.rotate(angle)
 if(flip)g.scale(-1,1)
 g.drawImage(sprites[kind],-.5*w,-.5*h,w,h);g.restore()
}
function lamp(g,x,y,size,c){
 const grad=g.createRadialGradient(x,y,.3,x,y,size)
 grad.addColorStop(0,c);grad.addColorStop(1,'transparent')
 g.fillStyle=grad;g.fillRect(x-size,y-size,2*size,2*size)
}
// Build an irregular crack network once per type. Each part is a rigid piece
// of the original silhouette with an individual centre and release delay.
const cracks={}
function debris(kind){
 if(cracks[kind])return cracks[kind]
 const img=sprites[kind],w=img.width,h=img.height
 const cols=kind==='mast'?3:kind==='bridge'?7:4,rows=['mast','temple','office'].includes(kind)?6:3
 const nodes=Array.from({length:rows+1},(_,r)=>Array.from({length:cols+1},(_,c)=>[
  w*(c+(!c||c===cols?0:.64*(random(r*7+c)-.5)))/cols,
  h*(r+(!r||r===rows?0:.68*(random(72+r*7+c)-.5)))/rows
 ]))
 const parts=[]
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const corners=[nodes[r][c],nodes[r][c+1],nodes[r+1][c+1],nodes[r+1][c]]
   const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1])
   const x=floor(min(...xs)),y=floor(min(...ys))
   const W=Math.ceil(max(...xs)-x),H=Math.ceil(max(...ys)-y)
   const f=make(W,H)
   f.beginPath();for(const [u,v] of corners)f.lineTo(u-x,v-y)
   f.closePath();f.clip();f.drawImage(img,-x,-y)
   parts.push({image:f.canvas,x:(x+W*.5)/w-.5,y:(y+H*.5)/h-1,w:W/w,h:H/h})
 }
 return cracks[kind]=parts
}
function fracture(g,lot,age){
 const {x,y,w,height:h,kind}=lot
 const water=kind==='sub'||kind==='bridge'
 const dir=kind==='sub'?1:x<176?-1:1
 g.save();g.globalAlpha=1-ease((age-3.1)/1.65)
 debris(kind).forEach((piece,i)=>{
   const {x:u,y:v}=piece
   const seed=i+lot.id*47
   const t=max(0,age-(1+v)*.12-random(seed)*.075)
   const sx=x+u*w,sy=y+v*h
   const speed=(u*96+dir*(12-31*v)+36*(random(seed+1)-.5))*(kind==='mast'?.74:1)
   const vy=-(14+random(seed+5)*62)
   const floorY=water?180:y-1-random(seed+28)*8
   const gravity=water?125:241
   const landing=(sqrt(max(0,vy*vy+4*gravity*(floorY-sy)))-vy)/(2*gravity)
   const fall=min(t,landing)
   const bounce=clamp((t-landing)/.19)
   const X=sx+speed*(fall+.061*bounce)
   const Y=sy+vy*fall+gravity*fall*fall-sin(bounce*PI)*3.2
   if(Y>180||X<-25||X>379)return
   g.save();g.translate(X,Y);g.rotate((random(seed+16)-.46)*6.2*(fall+.08*bounce))
   const W=piece.w*w,H=piece.h*h
   g.drawImage(piece.image,-.5*W,-.5*H,W,H)
   g.restore()
 })
 g.restore()
}
function waterBreak(g,lot,a){
 const below=lot.kind==='sub'
 if(a<0||a>2.25)return
 if(!below){
   for(let j=0;j<12;j++){
     const t=clamp((a-random(j)*.16)/1.18)
     const u=lot.x+(j-5.5)*t*10,r=4+13*t
     const y=144-sin(t*PI)*32*random(j+31)
     g.save();g.globalAlpha=.92*sin(PI*t)
     lamp(g,u,y,r,'#f4fafb');g.restore()
   }
 }
 const x=lot.x,y=below?lot.y-15:140
 for(let i=0;i<64;i++){
   const t=a-.33*random(i)
   if(t<=0)continue
   const dx=(random(i+12)-.5)*159
   const X=x+dx*t*.7+2*sin(i+t*6)
   const Y=y-(33+random(i+24)*101)*t+(below?0:114*t*t)
   if(Y>152)continue
   g.save();g.globalAlpha=clamp(1.08-t*.85)*(.38+.57*random(i*26))
   g.beginPath();g.arc(X,Y,.26+(below?2.4:1.35)*random(i+17),0,2*PI)
   if(below){g.strokeStyle='#e2ecf0';g.lineWidth=.56;g.stroke()}
   else{g.fillStyle='#e6e9e7';g.fill();g.fillRect(X,Y,.8,2+random(i+123)*5)}
   g.restore()
 }
}
class District{
 constructor(c,g){
   this.c=c;this.g=g;this.kind=c.kind;this.ready=ready
   this.lots=districts[this.kind].map(([kind,x,y,w,height],id)=>({kind,x,y,w,height,id}))
   this.fx=KaijuEffects.emitter(c,g)
   this.reset()
 }
 reset(){
   this.last=-50;this.epoch=-50;this.odometer=0;this.side=0;this.level=this.c.n
   for(const s of this.lots){s.at=-90;s.timer=0}
 }
 backdrop(q){
   const g=this.g,k=this.kind
   g.save()
   if(k==='progress')g.globalAlpha=.56
   g.drawImage(skyline(k),0,0,352,150)
   g.restore()
   if(k==='night'){
     g.save();g.globalAlpha=clamp(q);g.drawImage(skyline(k,true),0,0,352,150);g.restore()
   }
 }
 hit(i,delay=0){
   const s=this.lots[i],t=this.c.time
   if(t-s.at<2.1||this.c.still)return
   s.at=t+delay
   if(t-this.epoch>5.2){if(this.epoch> -1)this.odometer+=67;this.epoch=t}
   this.last=t;this.side=i
 }
 react(prev){
   const c=this.c,k=this.kind,n=c.n
   if(c.still)return
   switch(k){
     case 'send':this.hit(0,.235);break
     case 'agent':if(c.value==='working')this.hit(1,.16);break
     case 'volume':{
       if(prev!==undefined&&abs(n-this.level)<4&&n!==0&&n!==100)return
       const side=n>=this.level?1:0
       if(prev===undefined){this.hit(0,.18);this.hit(1,.31)}
       else this.hit(side,.12)
       this.level=n;break
     }
     case 'trim':{
       const a=Number(String(prev).split(',')[0]),pos=a===c.a?c.b:c.a
       this.hit(min(2,floor(pos/10)),.08);break
     }
     case 'night':this.hit(n?1:0,.24);break
     case 'takes':this.hit(n>+prev?min(4,2+floor(n/2)):max(0,2-floor(n/2)),.15);break
     case 'rating':this.hit(n-1,.14);break
   }
 }
 finishLoad(){this.hit(2,.06);this.hit(3,.17)}
 facade(s,t,q){
   const g=this.g,k=this.kind,a=t-s.at
   const sub=k==='send'
   if(sub){
     const attack=clamp((a+.235)/.235)*(1-ease((a-2.6)/1.7))
     s.x=288-65*attack+sin(t*1.86)*4
     s.y=128-3*attack+sin(t*2.8)*3
   }
   const {x,y,w,height:h,kind}=s
   if(a>=0&&a<4.76)fracture(g,s,a)
   if(a<0||a>3.75){
     const reveal=a<0?1:ease((a-3.75)/1.05)
     g.save();g.globalAlpha=reveal
     draw(g,kind,x,y,w,h,s.id%2&&kind!=='mast',sub?.045*sin(t*3):0)
     if(kind==='temple'&&k==='night'){
       g.globalAlpha=clamp(q)*reveal
       for(let i=0;i<5;i++)for(const u of [-1,0,1]){
         const X=x+u*w*.103,Y=y-h*(.65-.138*i)
         lamp(g,X,Y,5,'#ffca6fef')
         g.fillStyle='#ffefba';g.fillRect(X-.8,Y-1,1.5,2.2)
       }
     }
     if(kind==='mast'){
       const X=x,Y=y-h+2
       g.fillStyle='#f5331a';g.fillRect(X-1,Y-2,2,3)
       const scan=['thinking','working'].includes(this.c.value)
       if(scan&&sin(t*7+x)>.01)lamp(g,X,Y,10,'#ff4613')
       if(scan&&!this.c.still)for(let j=0;j<3;j++){
         const r=(j/3+t*.8)%1
         g.globalAlpha=(1-r)*reveal
         g.beginPath();g.arc(X,Y,4+19*r,-2.7,-.41);g.strokeStyle='#e73412';g.lineWidth=1.5;g.stroke()
       }
     }
     g.restore()
   }
   if(a<0)return
   if(sub||kind==='bridge')waterBreak(g,s,a)
   else if(a<6.8)this.fx.plume(s,a)
 }
 foreground(t,q){
   const g=this.g,k=this.kind,c=this.c,age=t-this.epoch
   const impact=t-this.last,active=impact>=0&&impact<5.6&&!c.still
   if(k==='send'){this.facade(this.lots[0],t,q);return}
   if(k!=='trim'){
     g.fillStyle='#191817';g.fillRect(0,143,352,7)
     if(k==='rating'||k==='night')for(const x of [6,23,312,343])draw(g,'shop',x,148,35,25,x>200)
     if(k==='agent'||k==='volume'||k==='progress'){
       for(let j=0;j<14;j++){
         if(j%4===3||j===0||j===11)continue
         if(j>1&&j<12&&k==='progress')continue
         draw(g,'shop',10+j*26,145,28,17+random(j)*6,j%2)
       }
     }
     if(k==='rating')draw(g,'shop',175,172,86,40,false)
   }
   for(const s of this.lots)this.facade(s,t,q)
   if(k==='trim'){
     g.drawImage(photo.image,0,990,1536,32,0,143,352,8)
   }else if(k!=='progress'){
     g.fillStyle='#211e1c';g.fillRect(0,147,352,3)
     // One vehicle per street. On impact a fire engine accelerates from its
     // starting position. The bus carries on out of frame in the other towns.
     const transit=k==='takes'||k==='rating'
     const start={takes:183,rating:89,volume:263,night:116,progress:74,agent:99}[k]
     const speed=transit?9:5
     const path=this.odometer+(this.epoch<0?0:67*ease(age/1.53))
     const x=c.still?start:(start+55+t*speed+path)%462-55
     draw(g,transit?'bus':'fire',x,149,transit?61:54,transit?30:28.5,false)
     if(!transit&&active&&sin(t*20)>0)lamp(g,x+12,126,7,'#ff2712')
   }
   if(active&&k!=='progress'){
     const p=clamp((age-.08)/4.95)
     const x=384-420*p,y=47+sin(p*PI*2)*12
     draw(g,'heli',x,y,53,25,false,.074*sin(p*11))

   }
 }
}
KaijuDistrict=District
})()
