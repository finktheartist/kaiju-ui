(()=>{
const base="lib/"
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const pulse=(t,a,w)=>Math.exp(-(((t-a)/w)**2))
const {sin,cos}=Math
const cache=new Map()
function load(kind){
  if(cache.has(kind))return cache.get(kind)
  const textures={}
  const ready=Promise.all(Object.entries(kaijuAtlas[kind]).map(async ([name,rect])=>{
    const img=new Image()
    img.src=assetURL('../art/'+kind+'/motion/'+name+'.webp',base).href
    await img.decode()
    textures[name]=[img,...rect]
  })).then(()=>textures)
  cache.set(kind,ready)
  return ready
}
function canvas(parent,name,w,h){
  const c=document.createElement('canvas')
  c.className=name;c.width=w;c.height=h
  c.setAttribute('aria-hidden','true')
  parent.append(c)
  return c.getContext('2d')
}
class Creature{
  constructor(host,kind){
    this.host=host
    this.kind=kind
    this.visible=true
    this.strength=1
    const place=host.$(({crossing:'.rail',iris:'.optic',squall:'.bank'})[kind])
    this.g=canvas(place,'creature',396,288)
    if(kind==='squall')this.air=canvas(host.$('.sky'),'rain',690,224)
    if(KaijuEffects)this.fx=new KaijuEffects(this,place)
    this.observe=new IntersectionObserver(([entry])=>{
      this.visible=entry.isIntersecting
      if(this.visible){if(host.motion.matches)this.step(0);host.play()}
    })
    this.onMotion=()=>{host.pause();this.reset();host.play()}
    this.ready=load(kind).then(data=>{
      this.data=data
      this.reset()
      host.root.querySelector('div').classList.add('alive')
      if(host.isConnected)host.play()
    }).catch(error=>{console.warn('Using the still pose',error)})
  }
  connect(){
    this.observe.observe(this.host)
    this.host.motion.addEventListener('change',this.onMotion)
    if(this.data)this.host.play()
  }
  disconnect(){
    this.observe.disconnect()
    this.host.motion.removeEventListener('change',this.onMotion)
  }
  reset(){
    this.fx?.reset()
    this.t=0;this.age=20;this.lastValue=undefined
    this.joints={};this.last='';this.seed=this.kind==='crossing'?29:73
    this.blink=this.kind==='squall'?2.51:3.42
    this.look=this.kind==='crossing'?1.38:1.82
    this.direction=0;this.lookUntil=-10;this.squint=0
    this.pass=-10;this.gust=-10;this.flash=-10;this.rainTime=-10
    if(this.data)this.step(0)
  }
  rand(){this.seed=Math.imul(16807,this.seed)>>>0;return this.seed/4294967296}
  // Integrate each joint separately. Never queue a gesture or interpolate
  // between baked scenes. A new input inherits each joint's current velocity.
  joint(name,goal,hz,damping=.8){
    const j=this.joints[name]??={x:goal,v:0}
    if(this.still){j.x=goal;j.v=0;return goal}
    const n=Math.max(1,Math.ceil(this.dt*120)),dt=this.dt/n
    const k=hz*2*Math.PI
    for(let i=0;i<n;i++){
      j.v+=((goal-j.x)*k*k-j.v*2*k*damping)*dt
      j.x+=j.v*dt
    }
    return clamp(j.x)
  }
  paint(...draws){
    let key=''
    for(const d of draws){
      const [name,v=0]=d
      const index=Math.round(clamp(v)*(this.data[name][6]-1))
      d[1]=index;key+=name+index+(d[2]?'@'+d[2]:'')+';'
    }
    if(key===this.last)return
    this.last=key
    this.g.clearRect(0,0,396,288)
    for(const [name,f,dy=0] of draws){
      const [img,x,y,w,h,cols]=this.data[name]
      this.g.drawImage(img,f%cols*w,Math.floor(f/cols)*h,w,h,x,y+dy,w,h)
    }
  }
  step(dt){
    if(!this.data||!this.visible||!this.host.isConnected)return false
    const h=this.host
    this.still=h.motion.matches||this.disabled||h.hasAttribute('disabled')
    this.dt=this.still?0:dt*(h.P.tempo??1)
    const t=this.t+=this.dt
    this.age+=this.dt
    this.strength=h.P.response??1
    if(t>this.blink+.38)this.blink=t+3.1+this.rand()*4.6
    if(t>=this.look){
      this.direction=this.rand()>.5?1:-1
      this.lookUntil=t+.31+this.rand()*.74
      this.look=t+2.3+this.rand()*4.3
    }
    this.glance=t<this.lookUntil?this.direction:0
    this.breath=this.still?0:(.56*sin(2.27*t+.16*sin(t))+.31*sin(3.41*t)+.13*cos(1.4*t))
    this.fx?.step(this.dt)
    this.recoil=this.fx?.recoil||0
    this[this.kind]()
    this.lastValue=h.value
    return !this.still
  }
  crossing(){
    const h=this.host,t=this.t,p=h.value/h.seconds
    const prev=(this.lastValue??h.value)/h.seconds
    // The crab straddles the track. A passing headlamp provokes a delayed
    // flinch. When the carriages stop it peers down, then glances away.
    if(!this.still&&Math.abs(p-prev)>.00001){
      this.age=0
      if((prev-.48)*(p-.48)<=0&&t-this.pass>.64)this.pass=t
    }
    const active=1-smooth((this.age-.55)/1.35)
    const gaze=.5+.455*Math.tanh((p-.5)*5.6)
    const look=gaze*(.9+.1*active)+.1*(1-active)*.5
    const focus=this.joint('eyes',look+this.glance*.17*(1-active)+this.breath*.022,4.9,.76)
    // Give the train clearance before watching the last carriage go by.
    const clearance=smooth((p-.24)/.21)*(1-smooth((p-.74)/.21))
    const after=t-this.pass
    const rise=this.joint('rise',.32-.19*this.recoil+.12*this.breath+.34*clearance+
      this.strength*(.29*pulse(after,.17,.16)-.12*pulse(after,.46,.15)),1.85,.70)
    const y=Math.round((.4-Math.round(rise*16)/16)*20.5)
    const claw=(side)=>{
      const near=pulse(p,.51+.14*side,.135)
      const delay=t-this.pass-(side>0?.14:.04)
      const flinch=.37*pulse(delay,.135,.13)-.14*pulse(delay,.35,.105)
      const shuffle=side===this.glance&&active===0?.17:0
      const up=.28+.045*side+.065*this.breath+.07*sin(t*1.91+side)*(!this.still)
               +this.strength*(near*(.18+active*.26)+flinch+shuffle)
      return this.joint(side<0?'left':'right',Math.min(.89,up),side<0?2.5:2.15,.61)
    }
    this.paint(['west',claw(-1),y],['east',claw(1),y],['shell',rise],['gaze',focus,y])
  }
  iris(){
    const t=this.t,h=this.host,stop=h.index/21
    if(this.lastValue!==undefined&&this.lastValue!==h.value){
      // A sudden flood of light prompts a reflex. Fine adjustments stay quiet.
      this.squint+=Math.max(0,Math.log2(this.lastValue/h.value))
      if(this.squint>1.08&&Math.abs(t-this.blink)>.58){this.blink=t+.075;this.squint=0}
      this.age=0
    }
    this.squint*=Math.exp(-this.dt*4.2)
    const focus=this.joint('pupil',stop+.062*this.recoil+.018*this.breath,stop>.5?4.2:3.3,.69)
    const follow=this.joint('curl',.25+focus*.5+.15*this.breath+
      this.strength*(focus-stop)*.42+.11*this.glance,1.56,.64)
    const r=t-this.blink
    const close=this.still?0:smooth(r/.105)*(1-smooth((r-.13)/.19))
    const layers=[['feelers',follow],['focus',focus]]
    if(close>.01)layers.push(['lids',close])
    this.paint(...layers)
  }
  squall(){
    const t=this.t,sky=this.host.value,storm=sky==='storm',sun=sky==='clear'
    if(!this.still&&this.lastValue!==sky&&this.lastValue!==undefined){
      this.age=0
      if(storm){this.gust=t+.145;this.flash=t+.09;this.blink=t+.205}
      else this.flash=this.gust=-10
    }
    const n=t-this.gust
    const turn=storm?-.31:sun?-.20:.025
    const surprise=storm?-.18*pulse(n,.2,.18):0
    const gaze=.5+(turn*(1-smooth((this.age-.56)/1.36))+surprise)*smooth((this.age-.095)/.09)+
      .17*this.glance*smooth((this.age-1.1)/.4)+.073*this.breath
    const head=this.joint('head',gaze+.13*this.recoil,2.81,.7)
    const duck=-.35*pulse(n,.143,.115)+.34*pulse(n,.438,.17)-.16*pulse(n,.82,.21)
    const height=this.joint('body',.45-.18*this.recoil+.16*this.breath+(storm?.12:0)+(this.still?0:duck*this.strength),2.44,.72)
    const dy=Math.round((.5-Math.round(height*16)/16)*19)
    const wing=side=>{
      const r=n-(side>0?.08:0)
      const brace=-.23*pulse(r,.1,.103)+.46*pulse(r,.37,.16)-.22*pulse(r,.68,.15)+.115*pulse(r,.95,.19)
      const wind=storm?.085*sin(t*3.4+.44*side)+.04*cos(t*5.7):0
      const fold=sun?.17:storm?.39+.23*smooth(n/.33):.39
      const release=sun?-.12*pulse(this.age,.29,.2):0
      const goal=fold+.054*this.breath+(this.still?0:this.strength*(brace+wind+release+.029*cos(t*2.3+side)))
      return this.joint(side<0?'left':'right',goal,side<0?2.6:2.2,.65)
    }
    const blink=!this.still&&t>this.blink&&t<this.blink+.106
    this.paint(['left',wing(-1),dy],['right',wing(1),dy],['breast',height],[blink?'blink':'mask',head,dy])
    this.rain(storm)
  }
  rain(on){
    const g=this.air,t=this.t
    if(!on&&!this.raining)return
    if(on&&t-this.rainTime<1/30&&!this.still)return
    this.raining=on;this.rainTime=t
    g.clearRect(0,0,690,224)
    if(!on)return
    g.save()
    const d=t-this.flash
    if(this.still||(d>=0&&d<.37)){
      g.globalAlpha=this.still?.87:Math.exp(-9*d)
      const flash=g.createRadialGradient(192,109,0,192,109,205)
      flash.addColorStop(0,'#fff9');flash.addColorStop(1,'#fff0')
      g.fillStyle=flash;g.fillRect(0,0,520,224)
      g.strokeStyle='#fff';g.shadowBlur=7;g.shadowColor='#fff';g.lineWidth=3
      g.stroke(new Path2D('M234 24L177 79 201 76 144 133 163 129 106 193M170 106L132 101 95 121 67 112'))
    }
    g.shadowBlur=0;g.strokeStyle='#f8f6ee';g.lineWidth=1.35
    for(let i=0;i<148;i++){
      const v=256+i*39%255,y=(i*119+t*v)%224
      const x=(i*313-y*.4+810)%741
      g.globalAlpha=.56*smooth((y-24)/86)*smooth(x/100)*smooth((690-x)/105)
      g.beginPath();g.moveTo(x,y);g.lineTo(x-4-i%4,y+9+i%8);g.stroke()
    }
    g.restore()
  }
}
KaijuCreature=Creature
})()
