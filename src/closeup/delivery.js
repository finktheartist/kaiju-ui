(()=>{
const clamp=n=>Math.max(0,Math.min(n,1))
const smooth=n=>clamp(n)**2*(3-2*clamp(n))
const car=asset('coupe.webp')
const markup=`<input type="file" id="input" hidden>
 <div class="dropbar">
  <button type="button" class="haul"><span class="parking"><img class="car" draggable="false" src="${car}" alt=""></span><span class="filename"></span></button>
  <button type="button" class="browse">Browse</button>
  <button type="button" class="remove" aria-label="Clear file" hidden>×</button>
 </div><div class="sr" role="status"></div>`
// The file never leaves the page: it is kept on the element as .file.
class Delivery{
 constructor(c){
   this.c=c
   this.car=c.q('.car')
   this.haul=c.q('.haul')
   const wrap=c.section,haul=this.haul
   c.input.onchange=()=>{if(c.input.files.length)this.stage(c.input.files)}
   this.browse=c.q('.browse')
   this.browse.onclick=()=>c.input.click()
   c.q('.remove').onclick=()=>{this.clear();c.sfx.play('return');this.browse.focus({preventScroll:true})}
   haul.onpointerdown=e=>{
     this.ignoreClick=false
     if(!e.isPrimary||e.button!==0||this.busy||(this.done&&this.file))return
     this.drag={id:e.pointerId,x:e.clientX,y:e.clientY}
     haul.setPointerCapture(e.pointerId)
   }
   haul.onpointermove=e=>{
     if(this.drag?.id!==e.pointerId)return
     if(!this.drag.moved&&Math.hypot(e.clientX-this.drag.x,e.clientY-this.drag.y)<3)return
     this.drag.moved=true
     this.follow(e)
   }
   haul.onpointerup=e=>{
     if(this.drag?.id!==e.pointerId)return
     const moved=this.drag.moved
     this.drag=null
     if(!moved)return
     this.ignoreClick=true
     if(this.follow(e))this.feed(false)
     else {this.park();c.sfx.play('return')}
   }
   haul.onpointercancel=haul.onlostpointercapture=e=>{
     if(this.drag?.id===e.pointerId){this.ignoreClick=true;this.park()}
   }
   haul.onclick=e=>{
     if(e.detail&&this.ignoreClick){this.ignoreClick=false;return}
     if(this.done&&this.file)this.download()
     else if(!this.busy)this.feed(true)
   }
   haul.onkeydown=e=>{if(e.key==='Escape'&&this.drag){this.ignoreClick=true;this.park()}}
   wrap.ondragover=wrap.ondragenter=e=>{
     e.preventDefault()
     if(this.busy)return
     if(e.dataTransfer)e.dataTransfer.dropEffect='copy'
     this.follow(e)
   }
   wrap.ondragleave=e=>{if(!wrap.contains(e.relatedTarget)&&!this.busy)this.park()}
   wrap.ondrop=e=>{
     e.preventDefault()
     if(this.busy)return
     const hit=this.follow(e)
     this.park()
     if(e.dataTransfer?.files.length&&this.stage(e.dataTransfer.files)&&hit)this.feed(false)
   }
 }
 clear(quiet=false){
   const c=this.c,changed=!!c.file
   c.sfx.stop('action')
   this.request?.abort()
   this.request=this.read=this.pending=null
   this.done=this.busy=this.failed=false
   this.file=c.file=null;c.input.value='';c.last=-99
   this.park()
   if(!quiet&&changed){c.sync();c.emit('input');c.emit('change')}
   this.status(quiet?'':'File cleared')
 }
 status(message){this.c.q('[role=status]').textContent=message}
 stage(files){
   const file=files[0]
   if(!file){this.clear();return false}
   if(files.length!==1||file.size>25*1024*1024){
     const error=files.length!==1?'One file at a time':'25 MB maximum'
     this.c.q('.hint').textContent=error;this.status(error);this.c.input.value=''
     return false
   }
   this.clear()
   this.file=file
   this.display()
   this.c.sfx.play('pickup')
   this.status('Ready. Drag '+file.name+' to the mouth or press the car.')
   return true
 }
 display(){
   const c=this.c,q=c.q,name=this.file?.name
   const action=this.done&&this.file?'Download':this.file?'Attach':'Feed the demo car'
   this.haul.setAttribute('aria-label',action+(name?' '+name:''))
   this.haul.title=this.haul.getAttribute('aria-label')
   this.browse.title='Attach one local file up to 25 MB.'
   q('.filename').textContent=this.busy?'Chomp!':this.done&&name?'↓ '+name:name||'Drag car to mouth'
   this.browse.hidden=!!this.file
   this.browse.disabled=this.busy
   q('.remove').hidden=!this.file
   this.haul.disabled=this.busy
   c.section.classList.toggle('delivered',!!(this.done&&name))
   q('.hint').textContent=this.failed?'Failed · retry':this.done?(name?'Attached ✓':'Fed! · Replay'):name?'Drag up to attach':'Demo car'
   if(this.busy)q('.hint').textContent='Feeding'
   c.dirty=true
 }
 // Calculate in the same space as the jaw, including scaled Canvas iframes.
 follow(e){
   const rect=this.c.q('.set').getBoundingClientRect()
   const x=352*(e.clientX-rect.left)/rect.width,y=150*(e.clientY-rect.top)/rect.height
   const hit=((x-176)/64)**2+((y-94)/33)**2<=1
   const gape=clamp(1-(Math.hypot(x-176,(y-94)*1.24)-14)/159)
   this.c.section.classList.remove('restock')
   this.c.over=true
   this.c.section.classList.add('over')
   this.move(x,y,gape,-.25*(1-gape))
   if(hit!==this.hit){
     this.hit=hit
     this.c.q('.hint').textContent=hit?'Release!':'Aim for the mouth'
   }
   return hit
 }
 move(x,y,gape,angle,scale=1){
   const c=this.c,el=this.car
   c.gape=gape;c.dirty=true
   // Parked at the left of the file row, just below the scene.
   el.style.transform='translate('+((x-this.homeX)/352*100)+'cqw,'+((y-this.homeY)/352*100)+'cqw) rotate('+angle+'rad) scale('+scale+')'
   this.x=x;this.y=y
 }
 get homeX(){return 352*.093}
 get homeY(){return 150+(this.c.q('.dropbar').offsetHeight/2+2)*352/(this.c.clientWidth||352)}
 park(){
   this.c.section.classList.remove('over')
   this.c.section.classList.toggle('restock',this.done&&!this.file)
   this.drag=this.hit=null;this.c.gape=.065;this.c.over=false
   this.car.style.transform=''
   this.display()
 }
 feed(auto){
   if(this.busy)return
   const c=this.c
   this.done=this.failed=false
   c.section.classList.remove('restock')
   this.busy=true
   this.from=auto?[this.homeX,this.homeY]:[this.x??176,this.y??94]
   this.travel=c.still?0:auto?.49:.13
   this.began=c.now
   this.pending=null
   this.request=new AbortController()
   c.section.classList.add('over')
   c.over=true
   this.display()
   this.step()
 }
 step(){
   if(!this.busy)return
   const c=this.c,elapsed=c.now-this.began,age=elapsed-this.travel
   if(age<0&&!c.still){
     const f=smooth(elapsed/this.travel)
     this.move(this.from[0]*(1-f)+176*f,this.from[1]*(1-f)+f*94-19*Math.sin(f*Math.PI),this.travel>.2?f:1,-.38*Math.sin(f*Math.PI))
     return
   }
   if(this.pending===null){
     c.last=c.now
     this.pending='waiting'
     const {signal}=this.request
     this.pending='ok'
   }
   const bite=c.still?1:smooth((age-.13)/.235)
   const open=age<.215?1:age<.42?0:age<.535?.31:.02
   if(age<.8||c.gape!==open)this.move(176+5*bite,94-4*bite,open,.33*bite,1-bite)
   if((!c.still&&age<.79)||this.pending==='waiting')return
   this.busy=false
   this.failed=this.pending==='error'
   this.done=!this.failed
   this.park()
   if(this.done&&this.file){
     c.file=this.file
     c.sync();c.emit('input');c.emit('change')
   }
   this.status(this.failed?'That did not work. Press the car to retry.':this.file?'Attached':'Demo car eaten')
 }
 async download(){
   const {signal}=this.request
   try{
     const blob=this.file
     if(signal.aborted)return
     const url=URL.createObjectURL(blob),a=document.createElement('a')
     a.href=url;a.download=this.file.name;a.click()
     setTimeout(()=>URL.revokeObjectURL(url),30000)
   }catch{if(!signal.aborted)this.c.q('.hint').textContent='Download failed'}
 }
}
KaijuDelivery={Delivery,markup}
})()
