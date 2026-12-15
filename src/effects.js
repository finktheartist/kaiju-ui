// A tiny effects unit. All coordinates are in the local miniature, independent
// of the input hit areas. Events have lifetimes, so reversing a dial does not
// rewind debris, smoke, or the response of the pilots.
(()=>{
const base="kit/"
const {PI,sin,cos,exp,floor,min,max,abs,sqrt}=Math
const clamp=x=>max(0,min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const rand=n=>{const f=sin(n*165.0421+9.547)*42837.541;return f-floor(f)}
const paths=new Map()
function poly(g,d,color){
 if(!paths.has(d))paths.set(d,new Path2D(d))
 g.fillStyle=color;g.fill(paths.get(d))
}
function line(g,x,y,X,Y,w,c){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function dot(g,x,y,r,c){
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
}
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
function glow(g,x,y,r,color){
 const q=g.createRadialGradient(x,y,0,x,y,r)
 q.addColorStop(0,color);q.addColorStop(1,color.slice(0,7)+'00')
 g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)
}
const field=Float32Array.from({length:16384},(_,i)=>rand(i))
function noise(x,y){
 const i=floor(x),j=floor(y),u=ease(x-i),v=ease(y-j)
 const a=(i&127)+((j&127)<<7),b=((i+1)&127)+((j&127)<<7)
 return (field[a]*(1-u)+field[b]*u)*(1-v)+(field[(a+128)&16383]*(1-u)+field[(b+128)&16383]*u)*v
}
function turbulence(x,y){
 return .52*noise(x,y)+.265*noise(x*2.12,y*2.12)+.15*noise(x*4.4,y*4.4)+.065*noise(x*9,y*9)
}
function smoke(seed){
 const g=surface(112,112),d=g.createImageData(112,112),v=d.data
 for(let y=0;y<112;y++)for(let x=0;x<112;x++){
  const i=(y*112+x)*4,r=Math.hypot(x-56,y-56)/56
  const n=turbulence(x*.048+seed,y*.046+seed)
  const density=(.58+.69*(n-.4)-r)*3
  const light=25+78*n*n+49*max(0,(54-y)/57)+28*r+rand(i)*10
  v[i]=light+3;v[i+1]=light;v[i+2]=light-3
  v[i+3]=225*ease(density)
 }
 g.putImageData(d,0,0)
 return g.canvas
}
// Bake the turbulent flame fronts once. Individual fires vary in speed,
// scale and phase. Each one cools to embers as the plume drifts past.
function flame(k){
 const g=surface(64,80),d=g.createImageData(64,80),v=d.data
 const t=k/32
 for(let y=0;y<80;y++)for(let x=0;x<64;x++){
  const i=(64*y+x)*4,h=1-y/80
  const f=turbulence(x*.07+1.3*sin(t*PI*2),y*.053+4*t)
  const a=(x/32-1)+(.16+h*.47)*(2*f-1)+h*.19
  const n=turbulence(x*.087+f*1.8+12,y*.051+f*2.1+t*6.2)
  const heat=1.29-abs(a)*.98-.99*h+1.12*(n-.5)+.64*(f-.53)-h*h*.42
  v[i]=255;v[i+1]=46+209*ease((heat-.21)*1.45)
  v[i+2]=7+202*ease((heat-.58)*1.55)
  v[i+3]=255*ease((heat-.14)*4.4)*ease((1-abs(a))/.2)*ease(y/8)*ease((80-y)/8)
 }
 g.putImageData(d,0,0)
 return g.canvas
}
let sprites
function textures(){
 return sprites??={smoke:[3,24,44,73,87].map(smoke),fire:Array.from({length:32},(_,i)=>flame(i))}
}
const black='#141414'
function chopper(g,t,x,y,scale,dir){
 if(BlackoutProps.ready)return BlackoutProps.heli(g,t,x,y,scale,dir)
 g.save();g.translate(x,y);g.scale(dir*scale,scale);g.rotate(.05*sin(t*3)+.06)
 // A little graphite miniature with a hanging undercarriage.
 poly(g,'M-5 -4L1 -5Q8 -5 11 1L9 4 1 5 -7 3 -18 0 -22 -7 -19 -7 -15 -2Z',black)
 poly(g,'M1 -4Q6 -4 9 0L3 0Z','#c2c1b9')
 poly(g,'M-3 -3L0 -4 1 0 -3 0Z','#858889')
 line(g,-3,-6,3,-6,2,black);line(g,0,-5,0,-8,1.1,black)
 line(g,-17,-8,17,-8,.6,'#16161673')
 const s=17*cos(t*43)
 line(g,-s,-8,s,-8,1.25,black)
 line(g,-3,3,-4,7,1.05,black);line(g,5,3,6,7,1.05,black);line(g,-8,7,9,7,1.45,black)
 line(g,-19-3*sin(t*31),-3-3*cos(t*31),-19+3*sin(t*31),-3+3*cos(t*31),.85,black)
 dot(g,-1.8,1.7,1.22,'#b6321f')
 if(cos(t*8)>.48)dot(g,-20,-6,1.05,'#ff4720')
 g.restore()
}
function convoy(g,x,y,s,dir,t){
 if(BlackoutProps.ready)return BlackoutProps.truck(g,x,y,s,dir,t)
 g.save();g.translate(x,y);g.scale(s*dir,s)
 poly(g,'M-15 0L-17 -6 -12 -9 -9 -9 -6 -14 3 -14 9 -10 15 -9 19 -5 15 0Z',black)
 poly(g,'M-15 -6H15L12 -1H-11Z','#53504d')
 for(let j=-11;j<14;j+=5)dot(g,j,-3.3,2.1,black)
 line(g,-7,-11,-10,-19,.7,black);line(g,6,-12,23,-16,2.2,black)
 g.fillStyle='#ccc5b2';g.fillRect(-5,-12,5,1.35)
 dot(g,14,-6,1,'#eee')
 for(let q=0;q<4;q++){
  const a=-21-q*6.3,b=cos(t*13+q*1.7)
  dot(g,a,-8+b*.2,1.33,black)
  line(g,a,-7,a-1,-3.5,2.3,black);line(g,a,-6,a+3,-6,1.2,black)
  for(const m of [-1,1])line(g,a-1,-4,a-1+m*b*2.2,0,1.05,black)
 }
 g.restore()
}
function tower(g,w,h,seed){
 if(BlackoutProps.ready)return BlackoutProps.tower(g,w,h,seed)
 g.fillStyle='#282725';g.fillRect(-w/2,-h,w,h)
 g.fillStyle='#131314';g.fillRect(w*.16,-h,w*.36,h)
 g.fillRect(-w/2-1,-h-1,w+2,1.4);g.fillRect(-w*.34,-h-3,w*.28,3)
 line(g,0,-h,0,-h-7,.67,black)
 for(let x=-w/2+1.8;x<w*.34;x+=3.5)for(let y=-h+2;y<-1;y+=4){
  g.fillStyle=rand(seed+x*y)>.47?'#e8e3d6':'#5b5956';g.fillRect(x,y,1.55,2.15)
 }
}
function fracture(g,site,age,plate,w,h){
 const {x,y,width,height,asset,id}=site
 const count=asset==='pagoda'?6:4
 const ratio=asset==='pagoda'?1.7:1
 const alpha=age>5.5?ease((age-5.5)/.75):0
 if(age>6.25)age=-1
 if(asset&&!plate)return
 for(let j=0;j<count;j++){
   const a=max(0,age-.043*(count-j))
   const fall=clamp(a*a*3.65/ratio)
   const dir=rand(j*72+id)>.47?1:-1
   const rot=dir*fall*(.21+.85*rand(j+25))
   const dy=height/count,top=y-height+dy*j
   const land=y-2-(count-1-j)*1.26
   const spread=dir*fall*width*(.03+.22*rand(id+j*7))
   const draw=(u,opacity)=>{
     if(!opacity)return
     g.save();g.globalAlpha*=opacity
     const pivot=top+dy*.5
     g.translate(x+spread*u,pivot+u*(fall*(land-pivot)-sin(fall*PI)*2));g.rotate(rot*u);g.translate(-x,-pivot)
     if(asset){
       const sx=(x-width*.5)*plate.width/w,sy=top*plate.height/h
       g.drawImage(plate,sx,sy,width*plate.width/w,dy*plate.height/h,x-width*.5,top,width,dy+.22)
     }else{
       g.beginPath();g.rect(x-width/2-2,top,width+4,dy+.15);g.clip()
       g.translate(x,y);tower(g,width,height-7,id*47)
     }
     g.restore()
   }
   draw(1,1-alpha);draw(0,alpha)
 }
}
const sheets=new Map()
function getPlate(kind,name){
 if(!name)return Promise.resolve(null)
 if(!sheets.has(name)){
   const img=new Image()
   img.src=assetURL('../art/'+kind+'/'+name+'.webp',base).href
   sheets.set(name,img.decode().then(()=>img))
 }
 return sheets.get(name)
}
class Effects{
 static emitter(host,g){
   return Object.assign(Object.create(Effects.prototype),{actor:{host},g,w:352,eye:false,palette:textures()})
 }
 constructor(actor,parent){
   this.actor=actor
   this.kind=actor.kind
   this.eye=this.kind==='iris';this.rail=this.kind==='crossing'
   this.w=this.eye?192:352;this.h=this.eye?192:this.rail?107:114
   this.g=surface(this.w*3,this.h*3)
   this.g.scale(3,3)
   const c=this.g.canvas;c.className='effects';c.setAttribute('aria-hidden','true');parent.append(c)
   const locations=this.eye?[[42,161,50,66,'domes'],[152,163,31,41,'domes'],[101,177,21,31]]:
     this.rail?[[32,104,20,39],[85,100,20,34],[129,104,14,31],[212,104,20,34],[263,102,21,43],[311,101,15,33]]:
     [[47,111,19,38],[96,112,22,32],[181,113,16,26],[244,110,49,85,'pagoda'],[306,112,20,39]]
   this.lots=locations.map(([x,y,width,height,asset],id)=>({x,y,width,height,asset,id,hit:-50}))
   this.reset()
   this.ready=getPlate(this.kind,this.eye?'domes':this.rail?null:'pagoda').then(img=>{
     this.plate=img;this.readyToDraw=true
     this.palette=textures()
     parent.classList.add('district')
     this.draw(true)
   })
 }
 reset(){
   for(const s of this.lots)s.hit=-50
   this.t=0;this.opened=-50;this.end=-50;this.lastHit=-50;this.lastDraw=-10
   this.recoil=0;this.sound=null;this.mark=0;this.turn=0;this.rest=false
   this.draw(true)
 }
 nearest(x){return this.lots.reduce((a,b)=>abs(x-a.x)<abs(x-b.x)?a:b)}
 hit(site,delay=0){
   if(this.actor.still)return
   if(this.t>this.end)this.opened=this.t
   this.end=this.t+5.4
   this.rest=false
   if(this.t-site.hit<1.15)return
   site.hit=this.t+delay
   if(!this.sound||this.t-this.sound.t>.81){
     const word=this.eye?'カチッ':this.rail?(this.turn%2?'ゴゴゴ':'ガタン'):site.id===3?'バリッ':site.id===0?'ドカン':'ドーン'
     this.sound={t:site.hit,side:site.x>this.w/2?1:-1,word}
   }
   this.lastHit=site.hit
   this.turn++
 }
 choose(value){
   const i=value==='storm'?3:value==='clear'?0:1
   this.hit(this.lots[i],value==='storm'?.14:0)
   if(value==='storm')this.hit(this.lots[4],.66)
 }
 step(dt){
   const a=this.actor,c=a.host
   if(a.still){if(this.t||this.end>0)this.reset();return}
   this.t+=dt
   const age=this.t-this.opened
   const beat=(age+.27+1.5)%1.49
   this.recoil=age>.87&&this.end-this.t>.8?exp(-(((beat-.49)/.11)**2)):0
   if(a.lastValue===undefined||a.lastValue===c.value)return
   if(this.rail){
     const value=c.value/c.seconds
     const lot=this.nearest(value*this.w)
     const drag=c.audio.paused||abs(c.value-a.lastValue)>.3
     if(drag||abs(value*this.w-lot.x)<3)this.hit(lot)
   }else if(this.eye){
     const d=c.index/21
     if(this.t-this.mark>.18||this.mark===0){
       const i=d<.37?0:d>.63?1:2
       this.hit(this.lots[i]);this.mark=this.t
     }
   }else this.choose(c.value)
 }
 plume(s,a){
   if(a<0||a>6.8)return
   const {x,y,id,height,asset}=s,g=this.g,{fire,smoke}=this.palette
   const size=(this.eye?.82:1)*(asset==='pagoda'?1.2:1)*(this.actor.host.P.flames??1)
   const origin=y-min(.56*height,26)-4
   const anchor=y-6-(y-origin-6)*(1-ease(a/.72))
   const wind=x<this.w*.5?-1:1
   // Two columns of staggered, backlit soot. A cooler veil of dust
   // rolls outward when the model hits the ground.
   for(let i=16;i>=0;i--){
     const life=(a-i*.22)/2.95
     if(life<0||life>1)continue
     const phase=i*5.39+id*26
     const z=life*(this.eye?71:83)
     const px=x+wind*(z*.29+9*sin(phase+life*3)*life)+sin(phase)*6
     const py=origin-z+13*ease(a/.63)
     const r=(14+45*life)*size*(.72+.51*rand(phase))
     g.save();g.translate(px,py);g.rotate(.43*phase+wind*.93*life)
     g.globalAlpha=.92*ease(life*8)*(1-ease((life-.48)*1.92))*(1-ease((a-4.1)/2.7))
     g.drawImage(smoke[i%5],-r,-r,2*r,2*r);g.restore()
   }
   for(let i=0;i<9;i++){
     const life=(a-.35-i*.055)/1.6
     if(life<0||life>1)continue
     const dx=(i%2?1:-1)*(1-exp(-life*2.6))*(24+18*rand(i))
     const r=8+23*life
     g.save();g.globalAlpha=.73*sin(PI*life)
     g.drawImage(smoke[(i+id)%5],x+dx-r,y-10-life*8-r,r*2,r*2);g.restore()
   }
   const flameSize=size*(1-ease((a-2.2)/2.9))*(.94+.07*cos(6*a+id))
   if(flameSize>.01){
     const burst=1+1.09*exp(-(((a-.175)/.152)**2))
     const r=flameSize*burst
     glow(g,x,anchor-7,31*r,'#f9491398')
     for(let j=0;j<3;j++){
       const n=floor(23*a+j*9+id*5)%32
       const w=(j===1?25:17)*r,h=(j===1?39:27)*r
       g.drawImage(fire[n],x-w*.5+(j-1)*7*flameSize,anchor-h+4,w,h)
     }
   }
   if(a<.4){
     const r=sin(PI*(a+.012)/.425)
     glow(g,x,origin,48*r*size,'#ffad43e0')
     glow(g,x,origin,25*r*size,'#fffcc2ff')
     dot(g,x,origin,9*r*size,'#ffffdc')
     if(this.eye){
       const t=ease(a/.12)
       g.save();g.globalAlpha=(1-ease((a-.08)/.21))*.86
       line(g,96,86,96+(x-96)*t,86+(origin-86)*t,3,'#ea3820')
       line(g,96,86,96+(x-96)*t,86+(origin-86)*t,1.2,'#fff2cb')
       g.restore()
     }
   }
   for(let i=0;i<28&&a<1.5;i++){
     const u=rand(id*30+i),v=rand(i*23+3),q=a-.094*rand(i*4.53)
     const dx=(u-.5)*132*q,dy=-(33+v*113)*q+138*q*q
     if(q<0||origin+dy>y)continue
     g.save();g.translate(x+dx,origin+dy);g.rotate(q*(7+15*u))
     if(i%3===0)line(g,0,0,3,1,1,'#ec7827')
     else{g.fillStyle=i%2?'#151412':'#49453e';g.fillRect(-1.8,-1.3,1.3+u*4,1+v*2)}
     g.restore()
   }
   if(a<4.3)for(let i=0;i<14;i++){
     const life=(a*1.17+rand(i*1.75+id))%1
     if(life>a)continue
     const px=x+life*(rand(i*2.113+id)-.48)*40+wind*life*11
     const py=anchor-life*57*flameSize
     g.globalAlpha=1-life
     line(g,px,py,px-wind,py+1.9,.95,'#ffad4b')
   }
   g.globalAlpha=1
 }
 army(){
   const {g,w,h,t,eye}=this,a=t-this.opened
   const span=this.end-t
   if(span<=0||a<.14)return
   const entry=ease((a-.14)/.84)*ease(span/1.03)
   const scale=eye?.77:1
   for(const sign of [-1,1]){
     const dir=-sign
     const home=sign<0?0:w
     const flight=clamp(entry*(sign<0?1:1.13))
     const x=home+dir*((eye?75:101)*flight-22+sin(a*1.06+sign)*9)
     const y=(eye?53:sign<0?31:23)+cos(t*3.43+sign)*3.7+sin(t+sign)*3
     const tx=(this.kind==='squall'?.46:.5)*w+sign*(eye?23:18)
     const ty=eye?94:this.rail?37:50
     const tick=(a+.27*sign+1.5)%1.49
     if(flight>.38){
       if(!eye){
         g.save()
         g.globalAlpha=.19*flight;g.fillStyle='#ffefbe'
         g.beginPath();g.moveTo(x,y+4);g.lineTo(tx+9,ty+11);g.lineTo(tx-7,ty+7);g.fill()
         g.restore()
       }
       for(let i=0;i<3;i++){
         const age=(tick-i*.106)/.31
         if(age<0||age>1.41)continue
         const destY=ty+i*2.3+sin(i+a)*3
         if(age<1){
           const X=x+(tx-x)*age,Y=y+3+(destY-y-3)*age
           line(g,X,Y,X-dir*6,Y-(destY-y)*.062,1.36,'#fc481a')
           line(g,X,Y,X-dir*3,Y-(destY-y)*.035,.8,'#fff8c8')
         }else{
           const r=sin((age-1)*PI/.41)
           glow(g,tx,destY,r*14,'#ff581fff');dot(g,tx,destY,r*3.2,'#fff6b9')
         }
       }
     }
     chopper(g,t+sign,x,y,scale,dir)
     if(!eye){
       const truckX=home+dir*(127*ease((a-.23)/1.56)*ease(span/.94)-26)
       convoy(g,truckX,h-1.2,.86,dir,t)
       const streak=(a+.24*sign+2)%1.06
       if(streak<.38&&flight>.7){
         const u=streak/.38,X=truckX+dir*18,Y=h-14
         const ex=X+(tx-X)*u,ey=Y+(ty-Y)*u-sin(u*PI)*5
         if(u<.25)glow(g,X,Y,11,'#ff9523ff')
         line(g,ex,ey,ex-dir*3,ey+5,1.5,'#ef6128')
         line(g,ex,ey,ex-dir*1.6,ey+2.7,.95,'#fff8b8')
       }
     }
   }
 }
 draw(force=false){
   if(!this.readyToDraw)return
   const g=this.g,t=this.t
   if(!force&&(this.rest||t-this.lastDraw<1/45))return
   this.lastDraw=t
   g.clearRect(0,0,this.w,this.h)
   for(const s of this.lots)fracture(g,s,t-s.hit,this.plate,this.w,this.h)
   for(const s of this.lots)this.plume(s,t-s.hit)
   if(!this.eye){
     // Dissolve soot into the paper at the top of the miniature.
     if(!this.mask){
       this.mask=g.createLinearGradient(0,0,0,21)
       this.mask.addColorStop(0,'#0000');this.mask.addColorStop(1,'#000')
     }
     g.save();g.globalCompositeOperation='destination-in'
     g.fillStyle=this.mask;g.fillRect(0,0,this.w,this.h);g.restore()
   }
   this.army()
   if(this.sound&&KaijuInk){
     const {word,side,t:start}=this.sound
     const age=t-start
     const em=this.eye?27:this.rail?25:28
     const x=this.eye?58:side>0?246:19
     const y=this.eye?28:this.rail?26:25
     KaijuInk.burst(g,word,x,y,em,this.eye?-.17:-.22,age,'#fa3920')
   }
   this.rest=t-this.lastHit>6.83&&t>=this.end
 }
}
KaijuEffects=Effects
})()
