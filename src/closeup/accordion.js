// The paper edges move with the open rows. Each set of claws sits in
// front of the fold. Only the creature behind it is clipped by the tear.
const booklet=[
 ['Story','Last Train','A hatchling races the last train across the bay.'],
 ['Cast','Cinder','Harbor hatchling'],
 ['Credits','Effects','Rubber suits and scale miniatures.']
]
function grasp(g,grip,x,y,a,w,f){
 g.save();g.translate(x,y);g.rotate(a)
 const shadow=g.createRadialGradient(0,0,0,0,0,w*.394)
 shadow.addColorStop(0,'#170d07c4');shadow.addColorStop(1,'#10070000')
 g.fillStyle=shadow;g.fillRect(-w/2,-w/2,w,w)
 strip(g,grip,round(clamp(f)*8),316,242,-w/2,-w*.38,w)
 g.restore()
}
class Accordion extends Scene{
 W=768;H=526
 files=['mask','grip','tear']
 markup=booklet.map(([title,label,copy],i)=>'<div class="leaf"><h3><button type="button" id="key'+i+'" aria-controls="panel'+i+'"><span>'+title+'</span><i aria-hidden="true"></i></button></h3><div class="answer" role="region" aria-labelledby="key'+i+'" id="panel'+i+'"><b>'+label+'</b><p>'+copy+'</p></div></div>').join('')
 bind(){
   this.rows=[...this.shadowRoot.querySelectorAll('.leaf')].map((node,i)=>{
     const button=node.querySelector('button'),answer=node.querySelector('.answer')
     KaijuInk.set(node.querySelector('span'))
     button.onclick=()=>this.select(this.index===i?-1:i)
     button.onkeydown=e=>{
       const target={ArrowUp:(i+2)%3,ArrowDown:(i+1)%3,Home:0,End:2}[e.key]
       if(target!==undefined){e.preventDefault();this.rows[target].button.focus()}
     }
     return {node,button,answer}
   })
   this.section.onpointermove=e=>{
     const r=this.section.getBoundingClientRect()
     this.aim=clamp((e.clientX-r.left)/r.width)
   }
   this.section.onpointerleave=()=>{this.aim=null}
 }
 get value(){return this.index<0?'':booklet[this.index][0].toLowerCase()}
 reset(){
   this.index=1;this.look=.32;this.aim=null;this.last=-50
   this.rows.forEach((row,i)=>row.q=row.from=+(i===1))
   this.layout()
 }
 select(i){
   this.sfx.play(i<0?'return':['pry','growl','flap'][i])
   this.index=i;this.last=this.now
   this.rows.forEach(row=>row.from=row.q)
   this.tick(0);this.change()
 }
 sync(){
   this.rows.forEach(({button,answer},i)=>{
     button.setAttribute('aria-expanded',i===this.index)
     answer.setAttribute('aria-hidden',i!==this.index)
   })
   this.internals.setFormValue(null)
 }
 layout(){
   for(const row of this.rows){
     row.node.style.setProperty('--open',row.q.toFixed(4))
   }
 }
 tick(dt){
   const age=this.now-this.last
   if(age<.5||this.rows.some((r,i)=>r.q!==+(i===this.index))){
     const f=this.still?1:ease(age,0,.39)
     this.rows.forEach((r,i)=>r.q=f===1?+(i===this.index):mix(r.from,+(i===this.index),f))
     this.layout()
   }
   const aim=this.aim??(.38+.19*sin(this.now*1.71))
   this.look=mix(this.look,aim,1-exp(-11*dt))
 }
 draw(g,t){
   let y=0
   for(const [i,row] of this.rows.entries()){
     y+=102
     const p=row.q,h=p*220
     if(p>.018){
       g.save()
       g.beginPath();g.rect(0,max(0,y-54*p),768,h+55*p);g.clip()
       const age=this.now-this.last
       this.reveal(g,i,y,p,t,this.still||i!==this.index?5:age)
       g.restore()
     }
     y+=h
   }
 }
 reveal(g,i,y,p,t,age){
   g.save()
   g.translate(211,y+110*p-14)
   g.scale(1.074,1.074)
   const q=p*120
   // Trace the two inside lips in the photographed paper's coordinates.
   const opening=new Path2D()
   opening.moveTo(161,-.48*q)
   opening.lineTo(186,-.42*q);opening.lineTo(172,-.26*q)
   opening.lineTo(168,-.2*q);opening.lineTo(156,-.12*q)
   opening.lineTo(141,.07*q);opening.lineTo(123,.18*q)
   opening.lineTo(103,.33*q);opening.lineTo(74,.45*q)
   opening.lineTo(148,.44*q);opening.lineTo(246,.74*q)
   opening.lineTo(299,.68*q);opening.lineTo(365,.8*q)
   opening.lineTo(436,.42*q);opening.lineTo(435,.2*q)
   opening.lineTo(455,-.09*q);opening.lineTo(452,-.14*q)
   opening.lineTo(466,-.29*q);opening.lineTo(478,-.37*q)
   opening.lineTo(391,-.71*q);opening.lineTo(332,-.8*q)
   opening.lineTo(257,-.75*q);opening.lineTo(210,-.57*q)
   opening.closePath()
   g.fillStyle='#100f0b';g.fill(opening)
   g.save();g.clip(opening)
   const shock=wave(age,.14,.32,.4,.78)
   const n=shock>0?16+round(5*shock):round(16*this.look)
   const w=(i===1?284:i===0?246:263)+17*shock
   g.translate(301+8*sin(2.45*t+i),-20+62*(1-p)+sin(t*3)*3-14*shock)
   g.rotate([-.12,.085,-.16][i]+sin(t*1.83)*.03)
   strip(g,this.mask,n,512,512,-w/2,-w*.402,w)
   g.restore()
   const {width,height}=this.tear
   g.save()
   g.globalAlpha=ease(p,0,.64)
   g.drawImage(this.tear,0,0,width,height/2,0,-q,525,119)
   g.drawImage(this.tear,0,height/2,width,height/2,0,q-119,525,119)
   g.restore()
   const widthGrip=115*(.62+.38*p)
   const curl=clamp(.8+.19*sin(t*2.4)-.76*wave(age,.01,.17,.23,.48))
   grasp(g,this.grip,195,-q+48+3*sin(t*2),-.29,widthGrip,curl)
   grasp(g,this.grip,380,q-54+3*sin(t*2+.7),.27,widthGrip,curl)
   g.restore()
 }
}
// Cast accordion V2. A different creature waits behind each heading: the
// stone crab under Story, the hatchling under Cast, the cyclops under Credits.
const troupe=[
 ['Story','Low Tide','A stone crab follows the last train across the bay.','crab',290,.452,-.07],
 ['Cast','Cinder','Harbor hatchling','mask',284,.402,.085],
 ['Credits','Effects','Rubber suits and scale miniatures.','urchin',276,.47,-.1]
]
class Troupe extends Accordion{
 files=['mask','crab','urchin','grip','tear']
 markup=troupe.map(([title,label,copy],i)=>'<div class="leaf"><h3><button type="button" id="key'+i+'" aria-controls="panel'+i+'"><span>'+title+'</span><i aria-hidden="true"></i></button></h3><div class="answer" role="region" aria-labelledby="key'+i+'" id="panel'+i+'"><b>'+label+'</b><p>'+copy+'</p></div></div>').join('')
 reveal(g,i,y,p,t,age){
   const [,,,face,size,lift,lean]=troupe[i]
   g.save()
   g.translate(211,y+110*p-14)
   g.scale(1.074,1.074)
   const q=p*120
   const opening=new Path2D()
   opening.moveTo(161,-.48*q)
   opening.lineTo(186,-.42*q);opening.lineTo(172,-.26*q)
   opening.lineTo(168,-.2*q);opening.lineTo(156,-.12*q)
   opening.lineTo(141,.07*q);opening.lineTo(123,.18*q)
   opening.lineTo(103,.33*q);opening.lineTo(74,.45*q)
   opening.lineTo(148,.44*q);opening.lineTo(246,.74*q)
   opening.lineTo(299,.68*q);opening.lineTo(365,.8*q)
   opening.lineTo(436,.42*q);opening.lineTo(435,.2*q)
   opening.lineTo(455,-.09*q);opening.lineTo(452,-.14*q)
   opening.lineTo(466,-.29*q);opening.lineTo(478,-.37*q)
   opening.lineTo(391,-.71*q);opening.lineTo(332,-.8*q)
   opening.lineTo(257,-.75*q);opening.lineTo(210,-.57*q)
   opening.closePath()
   g.fillStyle='#100f0b';g.fill(opening)
   g.save();g.clip(opening)
   const shock=wave(age,.14,.32,.4,.78)
   const n=shock>0?16+round(5*shock):round(16*this.look)
   const w=size+17*shock
   g.translate(301+8*sin(2.45*t+i),-20+62*(1-p)+sin(t*3)*3-14*shock)
   g.rotate(lean+sin(t*1.83+i)*.03)
   strip(g,this[face],n,512,512,-w/2,-w*lift,w)
   g.restore()
   const {width,height}=this.tear
   g.save()
   g.globalAlpha=ease(p,0,.64)
   g.drawImage(this.tear,0,0,width,height/2,0,-q,525,119)
   g.drawImage(this.tear,0,height/2,width,height/2,0,q-119,525,119)
   g.restore()
   const widthGrip=115*(.62+.38*p)
   const curl=clamp(.8+.19*sin(t*2.4)-.76*wave(age,.01,.17,.23,.48))
   grasp(g,this.grip,195,-q+48+3*sin(t*2),-.29,widthGrip,curl)
   grasp(g,this.grip,380,q-54+3*sin(t*2+.7),.27,widthGrip,curl)
   g.restore()
 }
}
customElements.define(TAG,Troupe)
})()
