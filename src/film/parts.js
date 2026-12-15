(()=>{
const base="lib/"
// Small form controls. Inputs own the value. The optional rig only observes it.
const url=path=>assetURL(path,base).href
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+d+'</svg>'
const icon=d=>svg('<path d="'+d+'"/>')
const poses=new Map()
function roll(name){
  if(poses.has(name))return poses.get(name)
  const imgs=Array.from({length:name==='iris'?25:13},(_,i)=>{
    const image=new Image()
    image.src=url('../art/'+name+'/'+String(i*(name==='iris'?1:2)).padStart(2,'0')+'.webp')
    return image
  })
  poses.set(name,imgs)
  return imgs
}
class Part extends HTMLElement {
  static formAssociated=true
  constructor(creature,content){
    super()
    this.internals=this.attachInternals?.()
    this.root=this.attachShadow({mode:'open'})
   this.sfx=score(this)
    this.root.innerHTML='<style>'+sheet('parts.css')+'</style>'+content
    this.$=sel=>this.root.querySelector(sel)
    this.puppet=this.$('img')
    this.kind=creature
    this.frames=roll(creature)
    this.motion=matchMedia('(prefers-reduced-motion: reduce)')
    this.P={speed:1,size:1,accent:'#d92d1e'}
    this.now=0
    this.paintPose(0)
  }
  connectedCallback(){
    if(!this.loaded){
      this.loaded=true
      if(KaijuInk){
        for(const label of this.root.querySelectorAll('.readout > span,.bank label span'))KaijuInk.set(label)
        this.$('div').classList.add('typeset')
      }
      this.toggleAttribute('scenery',true)
      if(KaijuCreature)this.actor=new KaijuCreature(this,this.kind)
      this.reset()
    }
    this.actor?.connect()
  }
  commit(value,notify=false){
    this._value=value
    this.internals?.setFormValue(String(value))
    if(this.actor&&this.motion.matches)this.actor.step(0)
    if(notify)this.emit('input')
  }
  get value(){return this._value}
  set value(value){this.setValue(value,false)}
  emit(type){this.dispatchEvent(new Event(type,{bubbles:true,composed:true}))}
  paintPose(v){
    const frame=this.frames[Math.round(clamp(v)*(this.frames.length-1))]
    if(this.actor?.data)return
    if(this.puppet.src!==frame.src)this.puppet.src=frame.src
  }
  formResetCallback(){this.sfx.reset();this.reset();this.actor?.reset();if(this.actor)this.play()}
  formStateRestoreCallback(value){this.value=value}
  formDisabledCallback(disabled){
    this.toggleAttribute('inert',disabled)
    if(this.actor){this.actor.disabled=disabled;this.actor.reset();this.play()}
    this.root.querySelectorAll('button,input').forEach(el=>el.disabled=disabled)
  }
  disconnectedCallback(){this.sfx.reset();this.pause();this.actor?.disconnect()}
  pause(){cancelAnimationFrame(this.raf);this.raf=0;this.last=0}
  play(){
    if(this.raf||!this.isConnected)return
    if(this.actor&&this.motion.matches&&(!this.audio||this.audio.paused))return
    const tick=time=>{
      this.raf=0
      const dt=this.last?Math.min(.06,(time-this.last)/1000):1/60
      this.last=time
      const more=this._advance(dt)
      if(this.actor?.visible)this.actor.fx?.draw()
      if(more)this.raf=requestAnimationFrame(tick)
      else this.last=0
    }
    this.raf=requestAnimationFrame(tick)
  }
  _advance(dt){this.now+=dt;return this.actor?.step(dt)??false}
}
class Scrub extends Part{
  constructor(){
    super('crossing',`<div class="transport">
      <button class="go" type="button" aria-label="Play">${svg('<path class="start" d="M7 3L21 12 7 21Z"/><path class="pause" d="M5 4h5v16H5ZM14 4h5v16h-5Z"/>')}</button>
      <div class="sound">
        <div class="rail"><svg viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true"><path/></svg><svg class="heard" viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true"><path/></svg>
          <span class="corridor" aria-hidden="true"><i></i></span>
          <span class="head"><img alt="" draggable="false"><i></i></span>
        </div>
        <input aria-label="Seek" type="range" min="0" max="1000" step="1">
      </div>
      <div class="time"><output></output><small></small></div>
      <audio preload="none"></audio></div>`)
    const a=this.audio=this.$('audio'),r=this.range=this.$('input'),btn=this.$('button')
    a.onloadedmetadata=()=>{if(a.duration>0&&Number.isFinite(a.duration)){this.seconds=a.duration;this.setValue(this.value)}}
    a.onplay=()=>{this.state();this.play()}
    a.onended=a.onpause=()=>{this.state();if(!this.drag)this.setValue(a.currentTime,false,false)}
    btn.onclick=()=>{if(a.paused)this.playAudio();else a.pause()}
    const seek=e=>{
      const d=this.drag
      if(!d||d.id!==e.pointerId)return
      const local=e.clientX-d.left
      const x=local<=0?0:local>=d.width?1:clamp((local-d.offset)/d.width)
      if(Math.abs(x*this.seconds-this.value)>.001)this.setValue(x*this.seconds,true)
    }
    r.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      e.preventDefault()
      r.focus({preventScroll:true})
      r.setPointerCapture(e.pointerId)
      const {left,width}=this.$('.rail').getBoundingClientRect()
      const dx=e.clientX-left-width*this.value/this.seconds
      // Grabbing the crab by a claw should not jump the track.
      const offset=Math.abs(dx)<Math.min(31,width*.12)?dx:0
      this.drag={id:e.pointerId,left,width,offset,initial:this.value,resume:!a.paused}
      a.pause();seek(e)
    }
    r.onpointermove=seek
    r.onlostpointercapture=()=>{
      if(!this.drag)return
      const {resume,initial}=this.drag
      this.drag=null
      if(initial!==this.value)this.emit('change')
      if(resume)this.playAudio()
    }
    r.oninput=e=>{e.stopPropagation();this.setValue(r.valueAsNumber/1000*this.seconds,true)}
    r.onchange=()=>this.emit('change')
  }
  async playAudio(){
    this.sfx.stop('action')
    if(!this.audio.hasAttribute('src')){
      // Preserve a seek made before the first play, even if the first animation
      // frame sees readyState=HAVE_METADATA before loadedmetadata is delivered.
      this.audio.src=this.source
      this.audio.currentTime=this.value
    }
    try{await this.audio.play()}catch(e){if(e.name!=='AbortError')this.emit('playbackerror')}
  }
  reset(){
    this.pause()
    this.audio.pause()
    this.drag=null
    this.seconds=this.audio.duration||Number(this.getAttribute('duration'))||14.25
    this.source=this.getAttribute('src')||url('../blackout.mp3')
    const levels=(this.getAttribute('peaks')||'').split(',').map(Number)
    const path=Array.from({length:80},(_,i)=>{
      const h=Math.round(3+(levels[i]||0)*20)
      return 'M'+(2.5+i*5)+' '+(24-h)+'v'+(2*h)
    }).join('')
    this.root.querySelectorAll('.rail path').forEach(p=>p.setAttribute('d',path))
    this.setValue(Number(this.getAttribute('value'))||0)
    this.state()
  }
  state(){
    this.$('button').setAttribute('aria-label',this.audio.paused?'Play':'Pause')
    this.$('.transport').classList.toggle('running',!this.audio.paused)
  }
  setValue(value,notify=false,seek=true){
    const v=clamp(Number(value)||0,0,this.seconds),p=v/this.seconds
    if(notify&&v!==this.value&&this.audio.paused)this.sfx.play('rail',{rate:.91+p*.24,gap:112})
    if(seek&&Number.isFinite(this.audio.duration)&&Math.abs(this.audio.currentTime-v)>.009)this.audio.currentTime=v
    this.range.value=Math.round(1000*p)
    this.$('.rail').style.setProperty('--progress',(100*p).toFixed(3)+'%')
    this.$('.rail').style.setProperty('--lean',(clamp(1-p*7)-clamp(1-(1-p)*7))*23+'%')
    const display=n=>Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,'0')
    this.$('output').textContent=display(v)
    this.$('small').textContent=display(this.seconds)
    this.range.setAttribute('aria-valuetext',display(v)+' of '+display(this.seconds))
    this.paintPose(p)
    this.commit(v,notify)
  }
  _advance(dt){
    if(!this.audio.paused&&this.audio.readyState>=1)this.setValue(this.audio.currentTime,false,false)
    return super._advance(dt)||!this.audio.paused
  }
  disconnectedCallback(){this.audio.pause();super.disconnectedCallback()}
}
const stops=[1.4,1.6,1.8,2,2.2,2.5,2.8,3.2,3.5,4,4.5,5,5.6,6.3,7.1,8,9,10,11,13,14,16]
class Aperture extends Part{
  constructor(){
    const ticks=stops.map((v,i)=>'<path transform="rotate('+(-126+i*12)+' 80 80)" d="M80 6v'+(i%3?5:11)+'"/>').join('')
    super('iris',`<div class="exposure">
      <div class="dial" tabindex="0" role="slider" aria-label="Aperture" aria-valuemin="1.4" aria-valuemax="16">
        <svg viewBox="0 0 160 160" aria-hidden="true"><g>${ticks}</g><circle class="pointer" cx="80" cy="10" r="5.7"/></svg>
        <span class="optic"><img alt="" draggable="false"></span>
      </div>
      <div class="readout"><span>Aperture</span><output></output>
      <div class="keys"><button type="button" aria-label="Open aperture">${icon('M5 12h14')}</button><button type="button" aria-label="Close aperture">${icon('M5 12h14M12 5v14')}</button></div></div></div>`)
    const dial=this.dial=this.$('.dial')
    let drag=null
    const dragTo=e=>{
      if(!drag)return
      const x=e.clientX-drag.cx,y=e.clientY-drag.cy
      const theta=Math.atan2(x,-y)*180/Math.PI
      if(drag.angle&&Math.abs(theta)>145)return
      const index=drag.angle?Math.round((clamp(theta,-126,126)+126)/12):drag.index+Math.round(((e.clientX-drag.x)-(e.clientY-drag.y))/(this.P.sensitivity||6))
      this.select(index,true,false)
    }
    dial.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      dial.setPointerCapture(e.pointerId);dial.focus({preventScroll:true})
      const r=dial.getBoundingClientRect()
      const cx=r.left+r.width/2,cy=r.top+r.height/2
      drag={cx,cy,x:e.clientX,y:e.clientY,index:this.index,angle:Math.hypot(e.clientX-cx,e.clientY-cy)>r.width*.34}
      dragTo(e)
    }
    dial.onpointermove=dragTo
    dial.onlostpointercapture=()=>{if(drag?.index!==this.index)this.emit('change');drag=null}
    dial.onkeydown=e=>{
      const step={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,Home:-25,End:25,PageUp:3,PageDown:-3}[e.key]
      if(step){e.preventDefault();this.select(this.index+step,true,true)}
    }
    this.root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>this.select(this.index+(i?1:-1),true,true))
  }
  reset(){this.setValue(this.getAttribute('value')||4)}
  setValue(value){
    const delta=i=>Math.abs(stops[i]-Number(value))
    this.select(stops.reduce((winner,_,i)=>delta(i)<delta(winner)?i:winner,0))
  }
  select(i,notify=false,done=false){
    const index=clamp(i,0,stops.length-1),stop=stops[index],text='f/'+stop
    if(index===this.index)return
    this.index=index
    this.paintPose(index/(stops.length-1))
    this.$('.pointer').setAttribute('transform','rotate('+(-126+index*12)+' 80 80)')
    this.dial.style.setProperty('--exposure',1-.67*index/(stops.length-1))
    this.dial.setAttribute('aria-valuenow',stop)
    this.dial.setAttribute('aria-valuetext',text)
    this.$('output').textContent=text
    this.commit(stop,notify)
    if(done)this.emit('change')
  }
}
const skies=[
  ['clear','Clear','<circle cx="12" cy="12" r="4.6"/><path d="M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.6 1.6M18 18l1.6 1.6M4 20l1.6-1.6M18 6l1.6-1.6"/>'],
  ['cloud','Cloud','<path d="M6 19a5 5 0 0 1-.6-9.9 6.6 6.6 0 0 1 12.8.6A4.6 4.6 0 0 1 18 19Z"/>'],
  ['storm','Storm','<path d="M5 15a4 4 0 0 1 1-7.9 6.2 6.2 0 0 1 12 1A3.6 3.6 0 0 1 19 15M13 11l-4 6h5l-3 5"/>']
]
class Weather extends Part{
  constructor(){
    super('squall',`<div class="perch"><div class="bank" role="radiogroup" aria-label="Weather">
      <div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="selected"><img alt="" draggable="false"></div>
      ${skies.map(([val,label,d])=>'<label><input type="radio" name="sky" value="'+val+'"><span>'+svg(d)+label+'</span></label>').join('')}
    </div></div>`)
    this.buttons=[...this.root.querySelectorAll('input')]
    this.onMotionChange=()=>{if(this.motion.matches)this.setValue(this.value)}
    this.buttons.forEach(b=>{
      b.onclick=()=>{if(this.value===b.value)this.actor?.fx?.choose(b.value)}
      b.oninput=e=>e.stopPropagation()
      b.onchange=e=>{e.stopPropagation();this.sfx.play({clear:'lamp',cloud:'flap',storm:'thunder'}[b.value]);this.setValue(b.value,true);this.emit('change')}
    })
  }
  connectedCallback(){
    super.connectedCallback()
    this.motion.addEventListener('change',this.onMotionChange)
    if(this.x!==this.target)this.setValue(this.value)
  }
  disconnectedCallback(){
    super.disconnectedCallback()
    this.motion.removeEventListener('change',this.onMotionChange)
  }
  reset(){
    this.pause();this.x=undefined;this.start=undefined;this.phase=1;this.now=0
    this.setValue(this.getAttribute('value')||'cloud')
  }
  setValue(value,notify=false){
    const i=Math.max(0,skies.findIndex(([v])=>v===value))
    this.buttons[i].checked=true
    this.target=i
    if(this.actor){
      this.x=i;this.phase=1
      this.paint();this.play()
    }else if(this.x===undefined||this.motion.matches||this.x===i){this.pause();this.phase=1;this.x=i;this.paint()}
    else {
      this.start=this.x;this.phase=0
      this.play()
    }
    this.commit(skies[i][0],notify)
  }
  paint(lift=0){
    this.$('.selected').style.transform='translateX('+this.x*100+'%)'
    this.puppet.style.setProperty('--hop',-lift*12+'px')
    this.paintPose(Math.min(1,this.x*.5+lift*.5))
  }
  _advance(dt){
    if(this.actor)return super._advance(dt)
    this.now+=dt
    if(this.start===undefined||this.phase===1)return false
    this.phase=Math.min(1,this.phase+dt*this.P.speed/.42)
    const u=this.phase
    this.x=this.start+(this.target-this.start)*u*u*(3-2*u)
    if(u===1)this.x=this.target
    this.paint(u===1?0:Math.sin(u*Math.PI))
    return u<1
  }
}
customElements.define(TAG,{'kaiju-scrub':Scrub,'kaiju-aperture':Aperture,'kaiju-weather':Weather}[TAG])

})()
