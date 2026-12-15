// Three camera studies. Use the same form contract and clock as earlier takes.
;(()=>{
'use strict'
const {sin,cos,atan2,hypot,PI,floor,round,exp,min,max,abs}=Math
const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
const mix=(a,b,t)=>a+(b-a)*t
const ease=(x,a=0,b=1)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
const wave=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const rand=i=>{const v=sin(i*7.47+1.23)*37455;return v-floor(v)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {glow,attack,helicopter,impact,finale}=KaijuBattle
function circle(g,x,y,r,fill){
 g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=fill;g.fill()
}
function strip(g,img,n,w,h,x,y,width){
 const height=width*h/w
 g.drawImage(img,n%7*w+1,floor(n/7)*h+1,w-2,h-2,x,y,width,height)
}
function image(path){
 const pic=new Image()
 pic.src=path
 return pic.decode().then(()=>pic)
}
const names={password:'Password',accordion:'Cast',drop:'File drop',checklist:'Checklist',progress:'Progress',aperture:'Aperture'}
const config={tempo:1,flames:1,accent:'#dc301d',grain:.19,fog:.59}
const styles=sheet('scene.css')
class Scene extends HTMLElement{
 static formAssociated=true
 constructor(){
   super()
   this.internals=this.attachInternals()
   this.attachShadow({mode:'open'})
   this.sfx=score(this)
   this.q=s=>this.shadowRoot.querySelector(s)
   this.kind=this.localName.split('-')[1]
   this.P={...config}
   this.observer=new IntersectionObserver(([e])=>{
     this.visible=e.isIntersecting
     if(this.visible)this.play()
     else this.pause()
   })
 }
 connectedCallback(){
   if(!this.section){
     const kind=this.kind
     this.shadowRoot.innerHTML='<style>'+styles+'</style><section class="'+kind+'"><canvas class="set" aria-hidden="true"></canvas><h2 id="title">'+names[kind]+'</h2>'+this.markup+'</section>'
     this.section=this.q('section')
     this.input=this.q('input')
     KaijuInk.set(this.q('h2'))
     const set=this.q('.set')
     // Render at twice the desktop width. The drawing coordinate system
     // stays fixed on phones and when the board scales a frame.
     const scale=1024/this.W
     set.width=1024;set.height=round(this.H*scale)
     this.g=set.getContext('2d')
     this.g.scale(scale,set.height/this.H)
     for(const type of ['input','change'])this.shadowRoot.addEventListener(type,e=>e.stopPropagation())
     this.bind()
     this.formResetCallback()
     const files=this.files.map(async name=>this[name]=await image(asset(name+'.webp')))
     this.ready=Promise.all(files).then(()=>{this.loaded=true;this.paint()})
   }
   this.observer.observe(this)
 }
 disconnectedCallback(){this.sfx.reset();this.pause();this.observer.disconnect();cancelAnimationFrame(this.queued);this.queued=null}
 get still(){return reduced.matches}
 formResetCallback(){this.sfx.reset();
   this.now=0;this.dirty=true;this.reset();this.sync();this.paint()
 }
 emit(type){this.dispatchEvent(new Event(type,{bubbles:true,composed:true}))}
 change(){this.sync();this.emit('input');this.emit('change');this.paint()}
 sync(){this.internals.setFormValue(this.value);this.dirty=true}
 _advance(dt){
   dt*=this.P.tempo
   this.now+=dt
   this.tick(dt)
   if(this.batching)return
   if(!this.still||this.dirty)this.paint()
 }
 // Let stepped playback process every input and collision while presenting
 // only the latest exposure per display refresh.
 fastForward(dt){
   this.batching=true
   try{this._advance(dt)}finally{this.batching=false}
   this.queued??=requestAnimationFrame(()=>{this.queued=null;this.paint()})
 }
 paint(){
   if(!this.loaded)return
   this.dirty=false
   const g=this.g
   g.save()
   g.clearRect(0,0,this.W,this.H)
   this.draw(g,this.still?0:this.now)
   g.restore()
 }
 play(){
   if(this.raf)return
   let then=0
   const loop=ms=>{
     this.raf=requestAnimationFrame(loop)
     if(then&&ms-then<1000/50)return
     this._advance(then?min(.075,(ms-then)/1000):0)
     then=ms
   }
   this.raf=requestAnimationFrame(loop)
 }
 pause(){cancelAnimationFrame(this.raf);this.raf=0}
}
