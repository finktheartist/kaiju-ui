// The three scenes share projection, lighting and hand-built miniature assets.
;(()=>{
'use strict'
const unit=BlackoutDuels={}
const {PI,sin,cos,abs,min,max,exp,floor,sqrt,round}=Math
const tau=2*PI,ink='#181713',cream='#f5f1e7',red='#dc301d'
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const mix=(a,b,f)=>a+(b-a)*f
const ramp=(n,a,b)=>clamp((n-a)/(b-a))
const smooth=(n,a=0,b=1)=>{const v=ramp(n,a,b);return v*v*(3-2*v)}
const rand=i=>{const x=sin(i*39.719+4.08)*3812.354;return x-floor(x)}
const wave=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))
const assets=new Map()
function load(url){
 if(!assets.has(url))assets.set(url,new Promise((ok,err)=>{
   const img=new Image()
   img.onload=()=>ok(img);img.onerror=err;img.src=url
 }))
 return assets.get(url)
}
async function loadArt(dest,asset,names){
 await Promise.all(names.map(async name=>{
   const path=['locations','miniatures','props'].includes(name)?'art/'+name+'.webp':name+'.webp'
   dest[name]=await load(asset(path))
 }))
}
function buffer(w,h,scale=3){
 const c=document.createElement('canvas')
 c.width=w*scale;c.height=h*scale
 const g=c.getContext('2d')
 g.scale(scale,scale)
 return g
}
function circle(g,x,y,r,fill,stroke,width=1){
 g.beginPath();g.arc(x,y,max(0,r),0,tau)
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function line(g,x,y,X,Y,color,width=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function glow(g,x,y,r,color){
 const a=g.createRadialGradient(x,y,0,x,y,r)
 a.addColorStop(0,color);a.addColorStop(1,'transparent')
 rect(g,x-r,y-r,r*2,r*2,a)
}
function paint(g,path,fill,edge,w=1){
 const p=new Path2D(path)
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke(p)}
}
const cells={office:[20,63,383,439],mast:[505,3,242,498],temple:[907,5,285,497],house:[1,878,411,336],bus:[845,939,408,207]}
function prop(g,film,name,x,baseline,w,h,mirror=false){
 g.save();g.translate(x,baseline);if(mirror)g.scale(-1,1)
 g.drawImage(film,...cells[name],-w/2,-h,w,h)
 g.restore()
}
// Rig film strips contain 25 photographs with a common root joint.
function suit(g,img,x,y,w,q,flip=false,angle=0){
 const h=w*5/6,n=round(clamp(q)*24)
 g.save();g.translate(x,y);g.rotate(angle)
 if(flip)g.scale(-1,1)
 g.drawImage(img,n%5*540+1,floor(n/5)*450+1,538,448,-w/2,-h/2,w,h)
 g.restore()
}
function mist(img){
 const g=buffer(352,150)
 g.drawImage(img,106,0,1290,351,0,38,352,112)
 g.globalCompositeOperation='destination-in'
 for(const side of [0,1]){
   const mask=side?g.createLinearGradient(0,0,352,0):g.createLinearGradient(0,38,0,150)
   for(const [p,a] of (side?[[0,0],[.095,1],[.9,1],[1,0]]:[[0,0],[.28,.1],[.6,.62],[1,1]]))mask.addColorStop(p,'rgba(0,0,0,'+a+')')
   rect(g,0,0,352,150,mask)
 }
 return g.canvas
}
// Reusable light and smoke elements. Combine uneven soft lobes once per
// material so the dozens of particles at impact only need a texture lookup.
const puffs=new Map()
function cloud(type){
 if(puffs.has(type))return puffs.get(type)
 const g=buffer(112,112,1)
 const palette=[['#201d19dc','#413e398f','#48464400'],['#fffddccb','#f8d6a2ad','#ece4d400'],['#fffaca','#ff961eec','#fd390200'],['#faf6f0ed','#e7e4decc','#ebe8de00']]
 for(let j=0;j<22;j++){
   const a=rand(j*5)*tau,d=j?rand(j*3)*28:0,x=56+cos(a)*d,y=56+sin(a)*d,r=j?11+rand(j)*17:39
   const gradient=g.createRadialGradient(x,y,0,x,y,r)
   const colors=palette[type]
   gradient.addColorStop(0,colors[0]);gradient.addColorStop(.43,colors[1]);gradient.addColorStop(1,colors[2])
   g.globalAlpha=j?.52:.9
   rect(g,x-r,y-r,r*2,r*2,gradient)
 }
 puffs.set(type,g.canvas)
 return g.canvas
}
function puff(g,type,x,y,r,a=1){
 if(a<=0||r<=0)return
 const old=g.globalAlpha;g.globalAlpha*=clamp(a)
 g.drawImage(cloud(type),x-r,y-r,r*2,r*2)
 g.globalAlpha=old
}
function sparks(g,x,y,age,size=1,blue=false){
 if(age<0||age>.93)return
 g.save();g.translate(x,y);g.scale(size,size)
 const hot=blue?'#88edff':'#ffa324'
 if(age<.25){
   glow(g,0,0,54*(1-age),blue?'#ccfcff':'#fff0ad')
   for(let i=0;i<12;i++){
     const a=rand(i)*tau,r=(18+rand(i+11)*28)*(1-age*4)
     line(g,0,0,r*sin(a),r*cos(a),'#fffbe9',1.2)
   }
 }
 for(let j=1;j<36;j++){
   const a=rand(j+11)*tau,d=98+rand(j*8)*135,u=age-.083*rand(j)
   if(u<0||u>.32+rand(47+j)*.59)continue
   const v=d*u/(1+1.35*u),sx=cos(a)*v,sy=sin(a)*v-49*u+140*u*u
   const k=1-.045/(u+.054)
   g.globalAlpha=1-smooth(u,.14,.87)
   if(j%3===0){
     g.save();g.translate(sx,sy);g.rotate(j+u*9);rect(g,-1,-.8,2+j%4,1.6,ink);g.restore()
   }else{
     line(g,sx,sy,sx*k,sy*k,hot,1.3)
     line(g,sx,sy,sx*k,sy*k,'#fffdee',.53)
   }
 }
 g.restore()
}
function blast(g,x,y,a,size=1){
 if(a<0||a>2.25)return
 g.save();g.translate(x,y);g.scale(size,size)
 const e=1-exp(-a*7)
 for(let j=1;j<=22;j++){
   const angle=rand(j)*tau,r=(12+rand(52+j)*28)*e
   const dx=cos(angle)*r+a*12,dy=sin(angle)*r*.74-a*(17+rand(42+j)*34)
   puff(g,0,dx,dy,(8+rand(j*7)*23)*(e+.48*a),1-smooth(a,.4,1.2+rand(j)*1.05))
 }
 if(a<.95){
   glow(g,0,0,92*(e+.27),'#ff5913')
   for(let j=0;j<15;j++){
     const t=a-.14*rand(j+48),angle=rand(j+11)*tau,r=(16+rand(j*4)*20)*e
     if(t>=0)puff(g,2,r*cos(angle),r*sin(angle)*.78-t*22,12+rand(j*6)*28,1-smooth(a,.23+rand(j)*.29,.92))
   }
   puff(g,2,0,0,46,1-smooth(a,.28,.7))
   if(a<.095)circle(g,0,0,36*(1-a/.095),'#fff9df')
 }
 sparks(g,0,0,a,1.34)
 g.restore()
}
function fire(g,x,y,t,s=1){
 g.save();g.translate(x,y);g.scale(s,s)
 for(let j=0;j<13;j++){
   const a=(t*.58+rand(j+43))%1
   puff(g,0,7*sin(j*4+a*3)+a*16,-68*a,9+17*a,.78*(1-a))
 }
 glow(g,0,0,24,'#ff4e0e')
 for(let j=0;j<14;j++){
   const a=(t*1.97+rand(j*3))%1
   puff(g,2,7*sin(j*4+a*3),-a*(12+14*rand(j)),(1-a)*12,1-a*.75)
 }
 g.restore()
}
