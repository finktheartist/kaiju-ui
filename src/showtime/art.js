// Photograph the set once. Above it, the actor's pose follows the live input.
(()=>{
const {sin,cos,PI,min,max,abs,floor,exp}=Math
const here="kit/"
const cache=new Map()
const red='#dc301d',ink='#181713',paper='#f5f1e7'
const clamp=v=>max(0,min(1,v))
const smooth=v=>clamp(v)**2*(3-2*clamp(v))
const noise=i=>{const v=sin(i*51+1.4)*16184;return v-floor(v)}
const cells={
 tower:[505,3,242,498],office:[20,63,383,439],temple:[907,5,285,497],
 shop:[1,878,411,336],bridge:[416,930,425,236],bus:[845,939,408,207],
 sub:[847,528,397,256],button:[1024,521,476,491]
}
function load(name){
 if(!cache.has(name))cache.set(name,new Promise((resolve,reject)=>{
   const image=new Image()
   image.onload=()=>resolve(image);image.onerror=reject
   image.src=assetURL('../art/'+name+'.webp',here).href
 }))
 return cache.get(name)
}
function disk(g,x,y,r,fill){
 g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
}
const palette={radio:[2,357,6],drop:[2,357,370],search:[696,326,198],password:[363,328,472]}
function skyline(k,img){
 const el=document.createElement('canvas')
 el.width=1056;el.height=450
 const g=el.getContext('2d')
 g.scale(3,3)
 const [sy,h,ox]=palette[k],ht=k==='password'?121:k==='radio'?84:109
 g.drawImage(img,ox,sy,min(1536-ox,h*352/ht),h,0,150-ht,352,ht)
 g.globalCompositeOperation='destination-in'
 const fade=g.createLinearGradient(0,150-ht,0,150)
 for(const [y,opacity] of [[0,0],[.26,.12],[.51,.64],[.9,1]])fade.addColorStop(y,'rgba(0,0,0,'+opacity+')')
 g.fillStyle=fade;g.fillRect(0,0,352,150)
 const fog=g.createLinearGradient(0,0,352,0)
 for(const [x,opacity] of [[0,0],[.05,1],[.95,1],[1,0]])fog.addColorStop(x,'rgba(0,0,0,'+opacity+')')
 g.fillStyle=fog;g.fillRect(0,0,352,150)
 return el
}
function spring(p,target,dt,still){
 if(still){p.x=target;p.v=0;return}
 for(let i=0,n=Math.ceil(dt*108);i<n;i++){
   p.v+=((target-p.x)*149-19*p.v)*dt/n
   p.x+=dt/n*p.v
 }
}
class Art{
 constructor(c){
   this.c=c
   const k=c.kind
   this.g=c.q('.set').getContext('2d');this.g.scale(3,3)
   this.films={}
   this.stunts=new BlackoutStunts(this)
   const film=k==='radio'?['radio0','radio1','radio2']:k==='search'?['search','cast','coil']:k==='password'?['password','west','east','sweep']:[k]
   this.ready=Promise.all([...film,'locations','miniatures','props'].map(async key=>this.films[key]=await load(key))).then(()=>{
     this.city=skyline(k,this.films.locations)
     for(const button of c.shadowRoot.querySelectorAll('.paint')){
       const g=button.getContext('2d')
       g.drawImage(this.films.props,...cells.button,0,0,168,168)
     }
   })
 }
 reset(){
   this.stunts.reset()
   this.points=this.targets().map(x=>({x,v:0}))
 }
 targets(){
   const c=this.c
   switch(c.kind){
     case 'radio':return c.radios.map(el=>+el.checked)
     case 'password':return [+(!c.show&&(c.active||c.input.value.length>0)),c.strength/4]
     case 'search':{
       if(c.pick===-1)return [c.engaged?c.look:.5,0]
       const age=c.now-c.last
       return [c.still?.5:.94-.85*smooth((age-.68)/.56),+(c.still||age>.99)]
     }
     case 'drop':return [c.gape]
   }
 }
 step(dt){
   this.stunts.update()
   const targets=this.targets()
   const speed=this.c.kind==='drop'?1.87:1
   this.points.forEach((p,i)=>spring(p,targets[i],min(.11,dt)*speed,this.c.still))
 }
 prop(name,x,base,w,h,flip=false){
   BlackoutProps.ground(this.g,x,base,w,h,name)
   const g=this.g
   g.save();g.translate(x,base);if(flip)g.scale(-1,1)
   g.drawImage(this.films.miniatures,...cells[name],-w/2,-h,w,h)
   g.restore()
 }
 suit(name,x,y,w,q,angle=0){
   const g=this.g,h=w*320/440
   g.save();g.translate(x,y);g.rotate(angle)
   g.drawImage(this.films[name],...this.frame(Math.round(clamp(q)*24)), -w/2,-h/2,w,h)
   g.restore()
 }
 // Keep bilinear filtering inside the exposed cell, clear of the next pose.
 frame(i,cols=5){return [i%cols*440+1,floor(i/cols)*320+1,438,318]}
 portrait(g,i,x,y,w){g.drawImage(this.films.cast,...this.frame(i,4),x-w/2,y-w*4/11,w,w*8/11)}
 draw(){
   const c=this.c,g=this.g,t=c.still?0:c.now,age=c.still?30:t-c.last
   const breath=c.still?0:sin(t*2.22+.34*sin(t*1.19))
   const pulse=age<1?sin(age*13)*exp(-4.6*age):0
   g.clearRect(0,0,352,150)
   g.drawImage(this.city,0,0,352,150)
   this[c.kind](g,t,age,breath,pulse)
 }
 radio(g,t,age,breath){
   // The selected hatchling rises from the shop fronts. Moving the disc
   // with the springs keeps a single sun in the sky on rapid reversals.
   const weights=this.points.map(p=>clamp(p.x))
   const total=weights.reduce((a,b)=>a+b,0)
   const x=weights.reduce((sum,w,i)=>sum+w*(i+.5)*352/3,0)/max(total,.01)
   disk(g,x,72,46,red)
   const centers=[352/6,176,352*5/6]
   const slot=this.c.radios.findIndex(r=>r.checked)
   const action=smooth((age-.08)/.18)*(1-smooth((age-.79)/.28))
   for(const [i,p] of this.points.entries()){
     const lift=p.x,beat=this.c.still?0:sin(2*t+1.9*i+.31*sin(i+3*t))
     const x=centers[i],y=118-38*lift+beat*1.8
     const shove=slot===1&&i!==slot?(i-1)*smooth((age-.25)/.19)*(1-smooth((age-.48)/.4)):0
     const call=i===slot?action:0
     this.suit('radio'+i,x+shove*9+call*(1-i)*6,y+abs(shove)*11-(i===1?call*4:0),144+15*lift,
       .105+.59*lift+.072*beat+.073*max(0,p.v)+call*.28,.035*beat+.023*p.v+shove*.27+call*(1-i)*.21)
   }
   this.prop('office',12,151,27,39);this.prop('office',340,151,27,39,true)
   for(const i of [0,1,2]){
     const x=centers[i]
     const delay=slot===1?.16+.26*abs(slot-i):.22+.13*abs(slot-i)
     const slam=age<1.26?exp(-4*max(0,age-delay))*sin(max(0,age-delay)*21):0
     this.prop('shop',x-25,151,56,31-9*slam,i===0)
     this.prop('shop',x+24,151,56,27-6*slam,i!==0)
     g.fillStyle=ink;g.fillRect(x-58.7,141,117.4,9)
     for(let j=-5;j<=5;j++){
       const lit=weights[i]>.57&&(slot!==2||age>1||age<.25||sin(age*36+j*.55)>.15)
       if(lit){g.save();g.shadowBlur=8;g.shadowColor='#ff7300'}
       disk(g,x+j*10.29,145.5,1.92,lit?'#ffdb86':'#756755')
       if(lit)g.restore()
     }
   }
   this.stunts.marquee(slot,centers[slot],age)
 }
 password(g,t,age,breath,pulse){
   const power=clamp(this.points[1].x)
   disk(g,169,74,53+15*power,red)
   this.stunts.mountain(t,breath,pulse)
   for(let i=1;i<=45;i++){
     const x=10+noise(i)*332+sin(t+.4*i)*4,y=(noise(i+101)*145+t*(7+8*noise(82+i)))%150
     disk(g,x,y,.45+noise(45+i)*1.04,'#fffef4cf')
   }
 }
 drop(g,t,age,breath,pulse){
   const c=this.c,q=clamp(this.points[0].x)
   disk(g,192,73,60,red)
   const gulp=age<1.19?sin(15*(age-.29))*exp(-4*max(0,age-.29))*smooth((age-.25)*14):0
   const leaning=c.over&&!c.delivery.busy?clamp(c.delivery.x/352)-.5:0
   this.suit('drop',176+leaning*14,85+breath*1.99+7*gulp,214,.012+.988*q+.017*breath,.019*breath+.054*gulp+.092*leaning)
   const kick=age<1.2?sin(19*(age-.41))*exp(-3*max(0,age-.41))*smooth((age-.39)*8):0
   for(const side of [-1,1]){
     g.save();g.translate(176+side*139,151);g.rotate(side*kick*.17)
     this.prop('office',0,0,53,side>0?67:64,side>0)
     g.restore()
   }
   for(const x of [6,72,279,343])this.prop('shop',x,150,46,27,x>175)
   this.stunts.pursuit(t,age,gulp)
 }
 spray(g,x,age,scale){
   if(age<0||age>1.31)return
   g.save()
   for(let i=0;i<116;i++){
     const a=age-.21*noise(i+90)
     if(a<0)continue
     const vx=(noise(i*3)-.5)*182*scale,vy=(98+170*noise(i+44))*scale
     const X=x+vx*(a+.096),Y=141-vy*a+217*a*a
     if(Y>144)continue
     g.globalAlpha=clamp((1.31-a)*1.33)
     g.beginPath();g.moveTo(X,Y);g.lineTo(X-vx*.024,Y+(vy-434*a)*.026)
     g.lineCap='round';g.lineWidth=.75+noise(i*11)*3.38
     g.strokeStyle=i%3?'#fffef0':'#9ca4a4';g.stroke()
   }
   g.restore()
 }
 harbor(g,t,age){
   const c=this.c
   if(c.pick===-1||age>3.24){
     const x=282+15*sin(t*1.3)
     this.prop('sub',x,149+sin(t*3)*1.74,71,45)
     return
   }
   // A jointed curl lifts the sub by its hull. Once the grip opens it
   // follows a ballistic arc, independent of the arm's recoil.
   const lift=smooth((age-.23)/.57),release=age-.8
   const curl=lift*(1-smooth((release-.046)/.46))
   const hide=1-smooth((age-.035)/.245)+smooth((age-1.12)/.34)
   const j=Math.round(curl*24)
   if(hide<1)g.drawImage(this.films.coil,j%5*260+1,floor(j/5)*300+1,258,298,215,91*hide,130,150)
   const drift=1-smooth(age/.24)
   const cx=281.5+11.2*sin(PI*lift)+drift*(.5+15*sin(t*1.3)),cy=119-76*lift+drift*(7.5+1.74*sin(t*3))
   if(release<1.15){
     const u=max(0,release)
     const x=cx-219*u,y=cy-146*u+289*u*u
     const angle=-.14*lift-6.7*u
     g.save();g.translate(x,y);g.rotate(angle)
     this.prop('sub',0,20+2.5*drift,64+7*drift,41+4*drift)
     g.restore()
   }
   if(age>2.42)this.prop('sub',282+15*sin(t*1.3),149+sin(t*3)*1.74+61*(1-smooth((age-2.42)/.82)),71,45)
   this.spray(g,251,age-.22,.67)
   this.spray(g,86,release-.855,1.19)
 }
 search(g,t,age,breath,pulse){
   const c=this.c,found=clamp(this.points[1].x)
   const glance=clamp(this.points[0].x+(c.engaged||c.pick!==-1?0:.32*sin(t*1.21)))
   const x=176+26*(glance-.5)
   disk(g,195,70,56,red)
   if(found<.99){
     this.suit('search',x,87+3.25*breath+142*found-2*pulse,209,glance,.044*breath)
     if(c.engaged&&found<.1){
       const aim=glance*312+20
       const beam=g.createLinearGradient(0,65,0,140)
       beam.addColorStop(0,'#fff5ba96');beam.addColorStop(1,'#ffe6a335')
       g.fillStyle=beam;g.beginPath();g.moveTo(x+(glance-.5)*46,77+breath*3)
       g.lineTo(aim+39,147);g.lineTo(aim-39,147);g.fill()
     }
   }
   if(found>.02&&c.lastPick!==-1)this.portrait(g,c.lastPick,176,84+breath*2+145*(1-found),207)
   this.prop('tower',52,143,44,94);this.prop('shop',58,147,54,34)
   this.prop('office',308,148,48,59,true);this.prop('shop',272,148,38,27)
   this.harbor(g,t,age)
   if(c.pick!==-1)this.spray(g,176,age-.99,.69)
   g.drawImage(this.films.locations,0,994,1536,25,0,133,352,17)
   if(c.pick!==-1&&age>1.66&&age<2.78){
     const wave=(age-1.66)/1.12
     g.save();g.globalAlpha=1-wave
     g.beginPath();g.ellipse(86,140,87*wave,7*wave,0,0,2*PI)
     g.lineWidth=3.3-2.5*wave;g.strokeStyle='#f5f3eb';g.stroke()
     g.restore()
   }
   for(let i=0;i<31;i++){
     const x=12+noise(i*6)*326+3*sin(3*t+i)
     g.fillStyle=i%2?'#fff9e093':'#17161577';g.fillRect(x,134+noise(i+35)*15,6+noise(i)*13,.9)
   }
 }
}
EncoreArt=Art
})()
