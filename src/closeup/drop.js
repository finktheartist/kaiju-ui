// Delivery owns file selection, upload, cancellation, receipts and download.
// The same gesture now runs along a horizontal road with the throat at its end.
const lip=new Path2D('M300 0H1024V413L721 345L648 308L584 308L497 287L462 251L300 268Z')
const chin=new Path2D('M0 258H333L406 338L467 337Q558 329 631 292L714 258L815 184V540H0Z')
const tongue=new Path2D('M0 276H210L389 320L466 339Q520 324 617 356L600 373L548 373L451 399L343 426L327 453H0Z')
const lowerTeeth=new Path2D('M330 442L347 427L372 416L423 406L469 392L505 392L531 389L550 372L573 381L593 357L607 362L616 346L757 257L800 258V536H325Z')
class Road extends KaijuDelivery.Delivery{
 get homeX(){return 0}
 get homeY(){return 94}
 display(){
   super.display()
   const c=this.c,q=c.q
   q('.hint').textContent=this.failed?'Try again':this.busy?'Chomp!':this.done?(this.file?'Attached ✓':'Fed! Tap to replay'):this.file?'Drag car to attach':'Drag car to mouth'
   q('.filename').textContent=this.file?(this.done?'↓ ':'')+this.file.name:''
   q('.filename').hidden=!this.file
   q('.filename').disabled=!this.done
   c.section.classList.toggle('loaded',!!this.file)
   if(!this.busy)this.move(0,94,.025,0)
   if(this.done&&this.file&&c.shadowRoot.activeElement===this.haul)q('.filename').focus({preventScroll:true})
 }
 follow(e){
   const c=this.c,r=c.section.getBoundingClientRect()
   const x=(e.clientX-r.left)*768/r.width,y=(e.clientY-r.top)*512/r.height
   const hit=x>=424&&x<740&&y>=164&&y<=394
   const p=clamp((x-146)/391)
   this.move(176*p,94,p,0)
   c.over=true
   this.hit=hit
   c.q('.hint').textContent=hit?'Release!':x>=424?'Aim for the mouth':'Drag car to mouth'
   c.paint()
   return hit
 }
 move(x,y,gape,angle,scale=1){
   const p=clamp(x/176)
   this.x=x;this.y=y
   const c=this.c
   c.gape=gape;c.dirty=true
   c.carX=146+391*p
   c.carY=347+7*sin(PI*p)-41*ease(p,.36,1)+(y-94)*.48
   this.car.style.transform='translate('+((c.carX-146)/7.68)+'cqw,'+((c.carY-320)/7.68)+'cqw) rotate('+(angle*.4+.066-.217*ease(p,.34,.78))+'rad) scale('+scale+')'
 }
}
class Drop extends Scene{
 W=768;H=512
 files=['jaw']
 markup=KaijuDelivery.markup.replace('<span class="filename"></span></button>','</button><button type="button" class="filename"></button>')+'<p class="hint"></p>'
 bind(){
   this.delivery=new Road(this)
   this.delivery.browse.classList.add('action')
   this.q('.filename').onclick=()=>{if(this.delivery.done)this.delivery.download()}
   this.q('.haul').onpointerenter=()=>{this.hot=true}
   this.q('.haul').onpointerleave=()=>{this.hot=false}
 }
 get value(){return this.file}
 reset(){this.hot=false;this.open=.03;this.delivery.clear(true)}
 tick(dt){
   const d=this.delivery
   d.step()
   const want=this.hot&&!d.busy&&!this.over ? .17:this.gape
   this.open=this.still?want:mix(this.open,want,1-exp(-dt*(d.busy?39:20)))
 }
 draw(g,t){
   const d=this.delivery
   const age=d.busy?this.now-d.began-d.travel:10
   const chomp=this.still?0:wave(age,.13,.32,.49,.8)
   const pull=this.still?0:wave(age,.005,.3,.52,.84)
   const angle=-.088+.31*this.open-.598*chomp+.013*sin(t*2.4)
   // The hinge is behind the cheek. The lower teeth stay planted while
   // the tongue withdraws and the skull pivots around the joint.
   const seamX=673-217*cos(angle)+47*sin(angle),seamY=291-217*sin(angle)-47*cos(angle)
   g.beginPath();g.moveTo(seamX, seamY-3)
   g.quadraticCurveTo(seamX+34,(seamY+343)*.5,459,350)
   g.lineTo(397,417);g.lineTo(542,441);g.lineTo(722,359)
   g.lineTo(731,218);g.lineTo(seamX+40,seamY-32)
   g.closePath();g.fillStyle='#0d0906';g.fill()
   g.save();g.clip(chin)
   if(pull>0)g.clip(lowerTeeth)
   g.drawImage(this.jaw,0,0,768,512)
   g.restore()
   if(pull>0){
     g.save()
     g.beginPath()
     g.moveTo(0,244);g.lineTo(531,231);g.lineTo(612,357)
     g.lineTo(550,379);g.lineTo(502,388);g.lineTo(438,403)
     g.lineTo(341,429);g.lineTo(0,462);g.clip()
     g.translate(496*pull,-25*pull);g.clip(tongue)
     g.drawImage(this.jaw,0,0,768,512)
     g.restore()
   }
   g.save();g.translate(673,291);g.rotate(angle);g.translate(-673,-291)
   g.clip(lip)
   g.drawImage(this.jaw,0,0,768,512)
   // Extend the spines under the edge of the frame through the bite.
   for(let i=0;i<7;i++){
     g.save()
     g.translate(767+32*i,0)
     if(i%2===0){g.translate(32,0);g.scale(-1,1)}
     g.drawImage(this.jaw,1472,0,64,1024,-.4,0,33,512)
     g.restore()
   }
   g.restore()
   if(!d.done&&age>.8){
     const z=clamp((this.carX-146)/391)
     g.save();g.translate(this.carX,this.carY+20);g.rotate(.066-.217*ease(z,.34,.78))
     BlackoutProps.ground(g,0,4,152,54,'fire')
     if(this.over)glow(g,76,-23,16,'#ffdb88')
     g.restore()
   }
   if(!d.busy&&!d.done&&this.carX<300){
     g.save()
     g.lineWidth=4;g.strokeStyle='#161510';g.setLineDash([16,16])
     g.lineDashOffset=-((t*39)%32)
     g.beginPath();g.moveTo(this.carX+90,333);g.lineTo(406,333);g.stroke()
     g.setLineDash([]);g.beginPath();g.moveTo(393,321);g.lineTo(407,333);g.lineTo(393,345);g.stroke()
     g.restore()
   }
   if(age>=.23&&age<.65&&!this.still){
     const a=(age-.23)/.42
     g.save();g.globalAlpha=1-a
     for(let i=0;i<14;i++){
       const u=rand(i)*1.8-.95,r=34+140*a*rand(i+62)
       circle(g,380-r*cos(u),348+r*sin(u)+58*a*a,1.9+rand(i*2)*4,i%3?'#df3114':'#fff5e0')
     }
     g.restore()
   }
 }
}
customElements.define(TAG,Drop)
})()
