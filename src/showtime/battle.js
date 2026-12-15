// Shared miniature effects. Flight paths are measured in the 352 x 150 set,
// so neither the moving claw nor the file target depends on the pixel ratio.
(()=>{
const {sin,cos,PI,exp,max,min,floor}=Math
const clamp=x=>min(1,max(0,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const random=i=>{const n=sin(i*83.61+17)*24175;return n-floor(n)}
const ink='#25201d'
function line(g,x,y,X,Y,w,color){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
function glow(g,x,y,r,color){
 const lamp=g.createRadialGradient(x,y,0,x,y,r)
 lamp.addColorStop(0,'#ffffdb');lamp.addColorStop(.32,color);lamp.addColorStop(1,color.slice(0,7)+'00')
 g.fillStyle=lamp;g.fillRect(x-r,y-r,2*r,2*r)
}
function helicopter(g,img,t,x,y,dir,w=51,angle=0){
 g.save();g.translate(x,y);g.scale(-dir,1);g.rotate(angle+.068*sin(t*3.9))
 const h=w*.49
 g.drawImage(img,418,558,412,202,-w*.5,-h*.5,w,h)
 line(g,-w*.09,-h*.33,-w*.06+w*.45*cos(t*47),-h*.41,1.3,'#181713bd')
 glow(g,w*.42,-h*.29,2.45,'#ff3e15')
 g.restore()
}
function impact(g,x,y,a,r,seed=0,cold=false){
 if(a<0||a>=1)return
 const color=cold?'#85e5ff':'#ff5a12'
 g.save()
 g.translate(x,y)
 g.globalAlpha=1-ease((a-.43)*1.8)
 for(let i=0;i<15;i++){
   const theta=i*2.4+seed,h=r*(.58+random(i+seed))*a*1.5
   const vx=cos(theta)*h,vy=sin(theta)*h
   line(g,vx*.76,vy*.76+r*a*a*.64,vx,vy+r*a*a*.67,1+random(i)*1.4,i%3===0?ink:i%2?color:'#ffedab')
 }
 const size=r*(.2+.8*ease(a*5))*(1-ease(a*1.46))
 if(size>0){
   glow(g,0,0,size*1.47,color)
   g.beginPath()
   for(let j=0;j<24;j++){
     const length=size*(j%2?.26:.56+random(j+seed)*.64)
     g.lineTo(length*cos(j*PI/12),length*sin(j*PI/12))
   }
   g.closePath();g.fillStyle='#fffbe0';g.fill();g.strokeStyle=color;g.lineWidth=1.25;g.stroke()
 }
 g.restore()
}
// A short charcoal trail separates the incoming sparks from the cream sky.
// A hit on the ice rebounds, instead of continuing through the yeti.
function streak(g,x,y,X,Y,q,r,seed,ice=false){
 if(q<0||q>1)return
 const aim=u=>[x+(X-x)*u,y+(Y-y)*u-9*sin(PI*u)]
 if(q<.54){
   const u=q/.54,[a,b]=aim(u)
   for(let i=0;i<9;i++){
     const t=u-i*.046;if(t<=0)break
     line(g,...aim(t),...aim(max(0,t-.05)),1.8+i*.31,'rgba(46,35,24,'+(.56-i*.06)+')')
   }
   line(g,...aim(max(0,u-.12)),a,b,2.2,'#ec3e10')
   glow(g,a,b,6,'#ffad1d')
 }else{
   const a=(q-.54)/.46
   impact(g,X,Y,a,r,seed,ice)
   if(ice&&a<.88){
     const dx=(x-X)*.58
     line(g,X+dx*max(0,a-.26),Y-69*max(0,a-.26),X+dx*a,Y-69*a,2.5,'#fff')
     glow(g,X+dx*a,Y-69*a,6,'#78dffe')
   }
 }
}
function attack(g,img,t,x,y,dir,X,Y,phase,r=16,w=52,ice=false){
 const q=phase-floor(phase)
 helicopter(g,img,t,x-dir*3*exp(-9*q),y,dir,w)
 streak(g,x+dir*w*.30,y+4,X,Y,q,r,floor(phase)+dir,ice)
}
// Opposite patrols are half a cycle apart. Recoil starts on the contact frame.
const phaseAt=t=>t*1.18+.18
const hitAge=t=>(phaseAt(t)+.5-.54)%.5
function chase(g,img,t,p,face,still){
 for(const dir of [1,-1]){
   const left=dir===1
   const room=left?face:352-face
   const lane=left?0:1.79
   const x=(left?0:352)+dir*min(max(23,room-87),55+22*sin(t*1.06+lane))
   const y=28+sin(t*2.6+lane)*8+(left?0:14)-16*clamp((126-room)/44)
   const phase=phaseAt(t)+(left?0:.5)
   if(still){helicopter(g,img,t,x,y,dir,48);continue}
   attack(g,img,t,x,y,dir,face-dir*(min(57,room*.45)+7*sin(phase*2)),68+26*sin(floor(phase)*3.74+lane),phase,14+10*p,room<108?38:54)
 }
}
// Bake the turbulent edges of five fireballs from the existing smoke plates.
// Color and alpha follow the density of the cloud, with a hot rolling core.
let fireballs
function flare(plate){
 const el=document.createElement('canvas')
 const n=el.width=el.height=plate.width
 const ctx=el.getContext('2d')
 ctx.drawImage(plate,0,0)
 const pixels=ctx.getImageData(0,0,n,n),d=pixels.data
 for(let i=0;i<d.length;i+=4){
   const x=(i/4%n)/n-.5,y=floor(i/4/n)/n-.5
   const heat=clamp(1.21-2.2*Math.hypot(x,y)+(d[i]-80)*.009+(d[i+3]-200)*.0028)
   d[i]=160+295*heat;d[i+1]=20+241*ease((heat-.18)*1.25);d[i+2]=9+204*ease((heat-.67)*3)
   d[i+3]=min(255,d[i+3]*1.3)
 }
 ctx.putImageData(pixels,0,0)
 return el
}
function finale(g,palette,a){
 if(a<0||a>2.95)return
 const {smoke}=palette
 fireballs??=smoke.map(flare)
 g.save()
 const roll=(plates,x,y,w,h,i,opacity)=>{
   if(opacity<=0||w<=0)return
   g.globalAlpha=clamp(opacity)
   g.drawImage(plates[i%plates.length],x-w/2,y-h/2,w,h)
 }
 const shock=ease(a/.54)
 if(shock<1){
   g.globalAlpha=1-shock
   g.beginPath();g.ellipse(243,105,10+shock*305,8+shock*167,0,0,2*PI)
   g.strokeStyle='#fff9cc';g.lineWidth=10*(1-shock)+1;g.stroke()
 }
 for(let i=0;i<22;i++){
   const dt=a-.15*random(i+6),k=ease(dt/.72)
   const size=(80+random(i)*105)*k
   roll(smoke,233+(random(i+31)-.54)*302*k,126-(38+random(i+7)*51)*k-33*dt,size,size,i,1-ease((dt-1.12)/1.64))
 }
 for(let i=0;i<29;i++){
   const dt=a-random(i)*.36,k=1-exp(-max(0,dt)*6)
   const size=(93+87*random(i+4))*k
   const x=245+(random(i+71)-.6)*278*k
   const y=116-59*k*random(i+61)-34*dt
   roll(fireballs,x,y,size,size*(.95+.52*dt),i,1-ease((dt-.23-random(i)*.41)/.87))
 }
 g.globalAlpha=1-ease(a/.83)
 if(a<.83)glow(g,239,103,32+147*ease(a/.31),'#ffdb50')
 for(let i=0;i<99;i++){
   const dt=a-.23*random(i),v=51+random(i+5)*217
   if(dt<=0||dt>1.81)continue
   const dx=(random(i+1)-.6)*483,dy=-v+98*dt
   const x=246+dx*dt,y=110+dy*dt
   g.globalAlpha=1-ease((dt-.7)/1.11)
   line(g,x,y,x-dx*.024,y-(dy+98*dt)*.024,1+random(i+3)*2.5,i%4===0?ink:i%4===1?'#ff6423':'#fff1ab')
 }
 g.restore()
}
KaijuBattle={hitAge,chase,finale,impact,helicopter,streak,attack,glow}
})()
