// Vertices live in the coordinates of the painted lot. The road, trees and
// crosswalks survive a strike, so adjacent collapses never erase one another.
const parcels=[
 ['Script',352,307,'M146 310L164 164L286 101L304 43L366 42L380 0H403L418 51L469 97L548 151L559 236L584 409L553 487L414 534L242 512L167 472Z'],
 ['Shoot',917,308,'M718 106H956L978 17L1028 10L1025 53L1085 56L1102 158L1127 440L1098 511L1026 533L815 496L729 448Z'],
 ['Edit',314,851,'M155 793L261 729L306 574L320 574L370 674L487 772L500 1020L288 1115L159 1009Z'],
 ['Export',932,848,'M782 734L816 727L847 653L900 648L921 593L1006 600L1060 668L1103 734L1105 1058L971 1108L795 1046Z']
]
const strike=.34
function ground(pic,lot){
 // A cached bed of concrete, glass and window mullions for each crater.
 const el=document.createElement('canvas')
 el.width=440;el.height=420
 const g=el.getContext('2d')
 g.scale(.88,.88);g.translate(250,210)
 g.fillStyle='#49443d';g.fillRect(-250,-210,500,490)
 for(let j=0;j<420;j++){
   const k=lot.i*501+j*11
   const a=rand(k)*PI*2,r=sqrtRand(k+3)
   const x=198*cos(a)*r,y=73+148*sin(a)*r
   const w=14+rand(k+1)*61,h=7+rand(k+4)*30
   g.save();g.translate(x,y);g.rotate(a*4)
   g.fillStyle='#171513';g.fillRect(1,4,w,h)
   g.drawImage(pic,lot.x-103+rand(k+8)*173,lot.y+rand(k+9)*130,w,h,0,0,w,h)
   g.fillStyle=j%2?'#20160d4a':'#d9cfb80d';g.fillRect(0,0,w,h)
   if(j%3===1){g.fillStyle='#c3bba9';g.fillRect(-4,1,w*.8,3)}
   g.restore()
 }
 return el
}
const sqrtRand=k=>Math.sqrt(rand(k))
class Checklist extends Scene{
 W=768;H=512
 files=['district','reach','cyclops']
 markup='<div class="tasks" role="group" aria-labelledby="title">'+parcels.map(([name])=>'<label><input type="checkbox" value="'+name.toLowerCase()+'"><i><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1 11 4 9l6 5L23 0l2 2-14 20-3-1Z"/></svg></i><span>'+name+'</span></label>').join('')+'</div><span role="status" class="count"></span><div class="city" aria-hidden="true"></div>'
 bind(){
   this.checks=Array.from(this.shadowRoot.querySelectorAll('input'))
   this.palette=KaijuEffects.emitter(this,this.g).palette
   this.lots=parcels.map((p,i)=>({i,x:p[1],y:p[2],path:new Path2D(p[3])}))
   const city=this.q('.city')
   const hover=i=>{this.hover=i;this.dirty=true}
   const locate=e=>{
     const b=city.getBoundingClientRect()
     return +(e.clientX>b.left+b.width/2)+2*(e.clientY>b.top+b.height/2)
   }
   city.onpointermove=e=>{if(e.pointerType!=='touch')hover(locate(e))}
   city.onpointerleave=()=>hover(-1)
   city.onclick=e=>this.checks[locate(e)].click()
   this.checks.forEach((input,i)=>{
     const label=input.parentElement
     const name=this.getAttribute('items')?.split('|')[i]?.trim()
     if(name){input.value=name;label.querySelector('span').textContent=name}
     label.onpointerenter=e=>{if(e.pointerType!=='touch')hover(i)}
     label.onpointerleave=()=>hover(-1)
     input.onfocus=()=>hover(i)
     input.onblur=()=>hover(-1)
     input.onchange=()=>{
       const lot=this.lots[i]
       const wasHit=this.now-lot.at>=strike
       lot.impact=input.checked&&!this.still
       this.sfx.play(input.checked?(this.still?'collapse':'sweep'):'return',{group:'lot'+i,rate:.91+i*.055})
       lot.restore=!input.checked&&wasHit&&!this.still?this.now:-100
       lot.at=input.checked?(this.still?-100:this.now):Infinity
       this.focusLot=i;this.engaged=this.now
       this.change()
     }
   })
 }
 get value(){return this.checks.filter(c=>c.checked).map(c=>c.value)}
 reset(){
   this.engaged=-10;this.focusLot=this.hover=-1;this.dx=this.dy=0
   const checked=(this.getAttribute('value')||'').split('|')
   this.checks.forEach((el,i)=>{
     el.checked=checked.includes(el.value)
     this.lots[i].at=el.checked?-100:Infinity
     this.lots[i].restore=-100;this.lots[i].impact=false
   })
 }
 sync(){
   const values=new FormData()
   for(const value of this.value)values.append(this.getAttribute('name')||'task',value)
   this.internals.setFormValue(values)
   this.q('.count').textContent=this.value.length+' / 4 done'
   this.dirty=true
 }
 tick(dt){
   for(const [i,lot] of this.lots.entries()){
     if(lot.impact&&this.now-lot.at>=strike){
       lot.impact=false
       this.sfx.play('collapse',{group:'lot'+i,rate:.91+i*.055,level:.76})
     }
   }
   const i=this.now-this.engaged<.72?this.focusLot:this.hover
   const d=this.still?1:1-exp(-dt*15)
   this.dx=mix(this.dx,i<0?.33*sin(this.now*1.9):i%2?1:-1,d)
   this.dy=mix(this.dy,i<0?.23*cos(this.now*1.6):i<2?-1:1,d)
 }
 draw(g,t){
   g.translate(263,7);g.scale(500/1254,500/1254)
   let shake=0,punch=0
   for(const lot of this.lots){
     const a=this.now-lot.at-strike
     if(a>=0&&a<.5&&!this.still)shake+=sin(a*81)*17*exp(-9*a)
     punch+=wave(a,-.32,-.1,.03,.26)
   }
   g.translate(shake*.64,shake)
   g.drawImage(this.district,0,0)
   for(const lot of this.lots)this.block(g,lot,t)
   for(const lot of this.lots)this.debris(g,lot,t)
   const x=631+23*this.dx,y=618+21*this.dy+9*sin(t*3)
   const contact=g.createRadialGradient(x,y,45,x,y,363)
   contact.addColorStop(0,'#160c07d6');contact.addColorStop(.62,'#180d0868');contact.addColorStop(1,'#15080100')
   g.fillStyle=contact;g.fillRect(x-363,y-363,726,726)
   // Alternate long feelers with shorter striking arms. The inner ends
   // pivot under the eye, the outside tips follow the nearest rooftop.
   for(let i=0;i<8;i++){
     const attack=i%2!==0
     const lot=this.lots[[3,2,0,1][i>>1]]
     const age=this.now-lot.at
     const reach=attack?wave(age,0,strike,strike+.074,.94):0
     const dir=i*PI/4+.095*sin(t*1.81+i*2)+(i<4?-.12:.12)
     const target=atan2(lot.y-y,lot.x-x)
     const angle=dir+atan2(sin(target-dir),cos(target-dir))*reach
     const w=attack?565+55*reach+32*sin(t*2+i):728+26*cos(t*1.4+i)
     const frame=round(attack&&age>=0&&age<.94?reach*24:4+3*sin(i+t*1.49))
     g.save()
     g.translate(x,y);g.rotate(angle);g.scale(1,i<4?1:-1)
     strip(g,this.reach,frame,420,320,-w*.091,-w*.381,w)
     g.restore()
   }
   g.save();g.translate(x,y);g.rotate(.095*sin(t*2))
   const size=443+12*sin(t*2.8)+38*min(1,punch)
   g.drawImage(this.cyclops,0,0,440,440,-size/2,-size/2,size,size)
   g.translate(this.dx*37,this.dy*36)
   circle(g,0,0,75,'#1b1714');circle(g,0,0,68,'#605345')
   for(let j=0;j<83;j++){
     g.rotate(PI*2/83);g.fillStyle=j%2?'#362e25':'#aba18e';g.fillRect(-1,51,2,15*rand(j))
   }
   circle(g,0,0,55,'#070605');circle(g,-16,-21,14,'#fffdf4');circle(g,8,-30,6,'white')
   circle(g,23,25,7,'#393636');g.restore()
 }
 block(g,lot,t){
   const {x,y,i,path}=lot
   const a=this.now-lot.at-strike,restore=this.now-lot.restore
   if(a>=0||restore<.41){
     lot.bed??=ground(this.district,lot)
     const f=a>=0?ease(a,0,.52):1-ease(restore,0,.41)
     g.save()
     g.clip(path)
     // At the outer edge the spire falls away to reveal bare paper.
     g.clearRect(x-261,y-337,522,677)
     const above=i<2?78:580
     g.fillStyle='#504a44';g.fillRect(x-260,above,520,578)
     g.fillStyle='#e5dbc7'
     for(let k=-4;k<=4;k++)g.fillRect(x+63*k,above+35,22,4)
     g.drawImage(lot.bed,x-250,y-210,500,477)
     // Collapse progresses floor by floor. Each band has its own delay,
     // shear and fall distance. Undo lifts the floors back into position.
     if(f<1)for(let j=0;j<14;j++){
       const shift=ease(f,j*.022,.72+j*.021)
       const h=46,Y=y-320+j*h
       g.globalAlpha=1-ease(shift,.72,1)
       g.drawImage(this.district,x-245,Y,490,h+2,x-245+shift*(rand(j)*81-40),Y+(y+206-Y)*shift,h*10.65,h+2)
     }
     g.restore()
   }
   if(this.hover===i){
     g.save();g.strokeStyle=this.P.accent;g.lineWidth=7
     g.setLineDash([31,17]);g.lineDashOffset=-t*40
     g.strokeRect(x-195,y-167,390,385);g.restore()
   }
 }
 debris(g,lot,t){
   const {x,y,i}=lot
   const a=this.now-lot.at-strike,back=this.now-lot.restore
   const {smoke,fire}=this.palette
   if(a<0&&back>.7)return
   g.save()
   if(a>=0&&a<.95){
     impact(g,x,y,a*1.46,187,i)
     // Flying cornices sample stone from the building that was hit.
     for(let j=0;j<43;j++){
       const k=j*18+i,h=13+30*rand(k+7),w=h*1.43
       const u=a-rand(k)*.21
       if(u<0)continue
       const d=(u*351+11)*rand(k+5)
       const z=u*(640*rand(k+1)+255)-988*u*u
       if(z<0)continue
       g.save();g.translate(x+d*cos(k),y+d*sin(k)-z);g.rotate(k+u*(rand(k+1)-.5)*23)
       g.fillStyle='#2d2722';g.fillRect(-w/2,-h/2+6,w,h)
       g.drawImage(this.district,x-125+rand(k+4)*205,y+rand(k+2)*120,w,h,-w/2,-h/2,w,h)
       g.restore()
     }
   }
   const u=a<0?back:a
   if(u<.77)for(let j=0;j<8;j++){
     const r=38+133*ease(u,0,.45)
     g.globalAlpha=.71*(1-ease(u,.21,.77))
     g.drawImage(smoke[j%5],x-r+u*310*cos(j),y-r+u*206*sin(j),r*2,r*2)
   }
   if(a>=.1){
     const heat=ease(a,.11,.42)
     for(let j=0;j<9;j++){
       const h=(t*.55+j/9+i*.41)%1,r=54+97*h
       g.globalAlpha=.73*sin(PI*h)*heat
       g.drawImage(smoke[(i+j)%5],x+sin(i+1)*h*102+sin(j*3)*41-r,y+75-341*h-r,r*2,r*2)
     }
     g.globalAlpha=heat
     glow(g,x,y+111,115,'#f14811')
     for(let j=0;j<5;j++){
       const h=(108+rand(j+i)*109+sin(t*6+j*4)*21)*this.P.flames
       g.drawImage(fire[floor(t*23+j*9+i)%32],x-64+(j-2)*43,y+131-h+31*rand(j),129,h)
     }
     for(let j=0;j<22;j++){
       const u=(t*.87+rand(j))%1
       circle(g,x+160*(rand(j+5)-.5)+sin(t*4+j)*31*u,y+113-u*264,6*(1-u),j%2?'#ff702a':'#ffd268')
     }
   }
   g.restore()
 }
}
customElements.define(TAG,Checklist)
})()
