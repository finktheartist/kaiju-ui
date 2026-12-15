// One interactive AudioContext per page. The context and each scene's decoder
// stay asleep until an actual gesture inside a control. Media playback (Play
// and Play roar) is explicit and separate from incidental interaction effects.
const room=window[Symbol.for('kaiju.ui.sound')]??=createRoom()
function createRoom(){
 const stops=new Set()
 const hush=()=>{for(const stop of stops)stop()}
 window.addEventListener('pagehide',hush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()})
 window.addEventListener('kaiju-effects-muted',hush)
 return {stops}
}
function makeScore(marks,encoded){
 // All instances of this tag share one small, gapless MP3 and one decode.
 let buffer
 function warm(){
   try{
     const ctx=room.ctx??=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
     if(ctx.state!=='running')ctx.resume().catch(()=>{})
     buffer??=ctx.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
       .catch(()=>{buffer=null;return null})
   }catch{} // A blocked audio device must never block a form or an animation.
 }
 return host=>{
   const voices=new Map()
   let armed=false
   const audible=()=>host.isConnected&&!document.hidden&&!window.Kaiju.effectsMuted&&
     !host.hasAttribute('silent')&&!host.matches(':disabled')
   const activate=e=>{
     if(!e.isTrusted||!audible())return
     armed=true
     warm()
   }
   for(const type of ['pointerdown','pointerup','keydown','click','input','change','drop'])
     host.shadowRoot.addEventListener(type,activate,true)
   function stop(group){
     const v=voices.get(group)
     if(!v)return
     voices.delete(group)
     if(v.node){
       const t=room.ctx.currentTime
       v.gain.gain.setTargetAtTime(0,t,.004)
       v.node.stop(t+.022)
     }
     if(!voices.size)room.stops.delete(reset)
   }
   function reset(){
     armed=false
     for(const group of voices.keys())stop(group)
   }
   new MutationObserver(()=>{if(!audible())reset()}).observe(host,{attributes:true,attributeFilter:['silent','disabled']})
   function play(name,{group='action',rate=1,level=1,gap=0}={}){
     if(!armed||!audible()||!buffer||!marks[name])return
     const ctx=room.ctx,now=performance.now()
     if(now-voices.get(group)?.at<gap)return
     stop(group)
     const v={at:now}
     voices.set(group,v);room.stops.add(reset)
     const finish=()=>{
       if(voices.get(group)===v)voices.delete(group)
       if(!voices.size)room.stops.delete(reset)
     }
     buffer.then(audio=>{
       // Cancel stale starts after a reset, superseding input, or a delayed unlock.
       if(!audio||voices.get(group)!==v||!audible()||performance.now()-now>240||ctx.state!=='running')return finish()
       const [offset,length]=marks[name]
       const node=v.node=ctx.createBufferSource(),gain=v.gain=ctx.createGain()
       node.buffer=audio;node.playbackRate.value=rate
       gain.gain.value=level
       node.connect(gain).connect(ctx.destination)
       node.onended=finish
       node.start(0,offset,length)
     }).catch(finish)
   }
   return {play,stop,reset}
 }
}
