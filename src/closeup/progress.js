const top=36,bottom=603
class Progress extends Scene{
 W=512;H=640
 files=['tower','climb','miniatures']
 markup='<input class="scrub" type="range" min="0" max="100" step="1" aria-labelledby="title" aria-orientation="vertical"><output aria-hidden="true"></output><button class="action start" type="button">Load</button><span role="status" class="sr"></span>'
 bind(){
   this.button=this.q('.start')
   this.palette=KaijuEffects.emitter(this,this.g).palette
   this.button.onclick=()=>{
     if(this.p>=100)this.p=0
     this.running=!this.running
     this.sfx.play(this.running?'pickup':'return')
     this.sync();this.paint()
   }
   // The whole tower is a touch target. Arrow keys, Home and End use
   // the browser's native vertical range semantics.
   const seek=e=>{
     const r=this.section.getBoundingClientRect()
     const y=this.H*(e.clientY-r.top)/r.height
     this.commit(round(100*clamp((bottom-y)/(bottom-top))))
   }
   this.input.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     e.preventDefault()
     this.input.focus({preventScroll:true})
     this.input.setPointerCapture(e.pointerId)
     this.pointer=e.pointerId
     seek(e)
   }
   this.input.onpointermove=e=>{if(this.pointer===e.pointerId)seek(e)}
   this.input.onpointerup=this.input.onlostpointercapture=this.input.onpointercancel=()=>{this.pointer=null}
   this.input.oninput=()=>this.commit(+this.input.value)
 }
 get value(){return String(floor(this.p))}
 set value(v){this.commit(v,false)}
 reset(){
   this.running=false;this.pointer=null
   this.initial=clamp(Number(this.getAttribute('value'))||0,0,100)
   this.p=this.initial;this.finish=-100;this.elapsed=0
 }
 soundStep(p){
   if(p===this.p)return
   if(p>=100)this.sfx.play('blast')
   else if(this.running&&floor(p/25)>floor(this.p/25))this.sfx.play('collapse',{level:.56,rate:1.36-p*.003})
   else if(!this.running)this.sfx.play('tick',{rate:.83+p*.004,gap:85})
 }
 commit(value,user=true){
   const p=clamp(Number(value)||0,0,100)
   if(user){this.running=false;this.soundStep(p)}
   if(p===100&&this.p<100)this.finish=this.now
   this.p=p;this.running=false;this.change()
 }
 sync(){
   super.sync()
   this.input.value=this.value
   this.q('output').textContent=this.value+'%'
   this.q('output').classList.toggle('complete',this.p===100)
   const label=this.p===100?'Replay':this.running?'Pause':this.p===this.initial||!this.p?'Load':'Resume'
   if(this.button.textContent===label)return
   this.button.textContent=label
   this.q('[role=status]').textContent=this.p===100?'Complete':this.running?'Loading':this.p===this.initial?'Ready':'Paused'
 }
 tick(dt){
   if(!this.running)return
   this.elapsed+=dt
   const old=this.value
   const p=min(100,this.p+dt*12.5)
   this.soundStep(p);this.p=p
   if(this.p>=100){
     this.running=false;this.finish=this.now;this.change();this.emit('complete')
   }else if(old!==this.value){this.sync();this.emit('input')}
 }
 tint(){
   // Preserve the photographed cross-bracing and specular highlights.
   const layer=document.createElement('canvas')
   layer.width=636;layer.height=1280
   const ctx=layer.getContext('2d')
   ctx.drawImage(this.tower,0,0,636,1280)
   ctx.globalCompositeOperation='multiply'
   ctx.fillStyle=this.P.accent;ctx.fillRect(0,0,636,1280)
   ctx.globalCompositeOperation='screen'
   ctx.fillStyle='#fc260634';ctx.fillRect(0,0,636,1280)
   ctx.globalCompositeOperation='destination-in'
   ctx.drawImage(this.tower,0,0,636,1280)
   this.red=layer;this.tintColor=this.P.accent
 }
 draw(g,t){
   if(this.tintColor!==this.P.accent)this.tint()
   const p=this.p/100,y=mix(bottom,top,p)
   const x=132,age=p===1&&!this.still?this.now-this.finish:20
   const clock=this.still?0:this.elapsed
   const hit=age<1?7*exp(-age*4)*sin(age*67):0
   g.drawImage(this.tower,x-159,0,318,640)
   g.save();g.beginPath();g.rect(0,y,303,640-y);g.clip()
   if(p>0)g.drawImage(this.red,x-159,0,318,640)
   g.restore()
   const rail=294
   g.strokeStyle='#171613';g.lineWidth=2
   g.beginPath();g.moveTo(rail,top);g.lineTo(rail,bottom)
   for(let i=0;i<=20;i++){
     const k=i%5===0?10:5,Y=mix(top,bottom,i/20)
     g.moveTo(rail-k,Y);g.lineTo(rail+k,Y)
   }
   g.stroke()
   // The hands approach the tip and feet clear the ground even at 0/100.
   const cy=clamp(y-2,88,543)+hit+(this.still?0:sin(t*2.9)*1.7)
   const cx=171+54*(cy/640)**1.75
   const w=211
   if(p===1)glow(g,132,16,22,'#ff3011')
   else if(p>0){
     for(const s of [-1,1]){
       const edge=9+115*(y/642)**1.71
       glow(g,x+s*edge,y,9+2*cos(t*4),'#ff3d12')
     }
   }
   const n=p===1?24+round(12*clamp(age/.81)):floor(p*9*24)%24

   g.save()
   const hx=209+sin(t*1.8)*16-161*wave(p,.54,.635,.76,.875),hy=49+sin(t*2.9)*8+ease(p,.59,.81)*277
   if(this.running&&!this.still){
     attack(g,this.miniatures,clock,hx,hy,-1,cx+11,cy-39,clock*1.7,29,92)
   }else if(p<1)helicopter(g,this.miniatures,t,hx,hy,-1,92,-.15)
   strip(g,this.climb,n,440,440,cx-w/2,cy-w/2,w)
   if(age<2.94){
     g.translate(147,109);g.scale(.83,.83);g.translate(-243,-105)
     finale(g,this.palette,age)
   }
   g.restore()
   g.beginPath()
   g.moveTo(rail-10,y);g.lineTo(rail+23,y-15);g.lineTo(rail+23,y+15)
   g.closePath();g.fillStyle=this.P.accent;g.fill()
   g.lineWidth=2;g.strokeStyle='#f5f1e7';g.stroke()
 }
}
customElements.define(TAG,Progress)
})()
