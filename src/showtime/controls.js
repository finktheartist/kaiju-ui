(()=>{
const script="kit/"
const cast=[{"name":"Radio Cicada","role":"agent","pose":13,"habitat":"Broadcast district"},{"name":"Mountain Yeti","role":"password","pose":1,"habitat":"Snow country"},{"name":"Glass Eye","role":"search","pose":11,"habitat":"Fishing port"},{"name":"Parcel Toad","role":"drop","pose":15,"habitat":"Warehouse district"},{"name":"Harbor Angler","role":"depth","pose":12,"habitat":"Deep water"},{"name":"Temple Moth","role":"night","pose":21,"habitat":"Temple grounds"},{"name":"Thunder Lizard","role":"volume","pose":14,"habitat":"Downtown"},{"name":"Lantern Lion","role":"rating","pose":14,"habitat":"Temple grounds"},{"name":"Matinee Drake","role":"radio0","pose":18,"habitat":"Cinema district"},{"name":"Twilight Drake","role":"radio1","pose":16,"habitat":"Cinema district"},{"name":"Midnight Drake","role":"radio2","pose":19,"habitat":"Cinema district"},{"name":"Heavy Lifter","role":"progress","pose":12,"habitat":"Downtown"}]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const hours=[['14:00','2:00','PM'],['18:30','6:30','PM'],['21:45','9:45','PM']]
const icon=(id,d)=>'<svg class="'+id+'" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'
const clear=icon('cross','<path d="M6 6 18 18 M18 6 6 18"/>')
const mag=icon('magnify','<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>')
const eye=icon('eye','<path d="M1.6 12s4-7.3 10.4-7.3S22.4 12 22.4 12s-4 7.3-10.4 7.3S1.6 12 1.6 12Z"/><circle cx="12" cy="12" r="3.3"/><path class="slash" d="M3 3 21 21"/>')
const painted='<canvas class="paint" width="168" height="168" aria-hidden="true"></canvas>'
const markup={
 radio:['Showtime','Pick one',
  '<div class="choices" role="radiogroup" aria-labelledby="title">'+hours.map(([v,t,period])=>
    '<label><input type="radio" name="time" value="'+v+'"><i class="pip">'+painted+'</i><span>'+t+' <small>'+period+'</small></span></label>').join('')+'</div>'],
 password:['Password','Demo only',
  '<div class="entry"><input id="input" aria-labelledby="title" type="password" autocomplete="off" placeholder="Try a made-up password" spellcheck="false" autocorrect="off" autocapitalize="off"><button class="reveal" type="button" aria-label="Show password" aria-controls="input">'+eye+'</button></div>'],
 search:['Cast search','12 monsters',
  '<div class="entry">'+mag+'<input type="search" aria-labelledby="title" role="combobox" aria-autocomplete="list" aria-controls="options" aria-expanded="false" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Find a monster"><button class="clear" aria-label="Clear search" hidden type="button">'+clear+'</button></div><div role="listbox" aria-labelledby="title" id="options" hidden></div><div role="status" class="sr"></div>']
}
class Control extends HTMLElement{
 static formAssociated=true
 constructor(){
   super()
   this.attachShadow({mode:'open'})
   this.sfx=score(this)
   this.internals=this.attachInternals()
   this.kind=this.localName.slice(6)
   this.q=sel=>this.shadowRoot.querySelector(sel)
 }
 connectedCallback(){
   if(!this.art){
     const k=this.kind,[title,note,content]=markup[k]
     this.shadowRoot.innerHTML=`<style>${sheet('control.css')}</style>
       <section class="${k}">
         <div class="heading"><h2 id="title">${title}</h2><small class="hint">${note}</small></div>
         <div class="scene"><canvas class="set" width="1056" height="450" aria-hidden="true"></canvas></div>
         ${content}
       </section>`
     KaijuInk.set(this.q('h2'))
     this.input=this.q('input')
     this.section=this.q('section')
     this.radios=Array.from(this.shadowRoot.querySelectorAll('input[type=radio]'))
     this.art=new EncoreArt(this)
     this.bind()
     this.formResetCallback()
     this.ready=this.art.ready.then(()=>{this.loaded=true;this.paint()})
   }
   this.observer??=new IntersectionObserver(([entry])=>{this.visible=entry.isIntersecting;if(this.visible)this.paint()})
   this.observer.observe(this)
   this.play()
 }
 disconnectedCallback(){this.sfx.reset();this.pause();this.observer.disconnect()}
 get still(){return reduced.matches}
 get value(){
   if(this.kind==='radio')return this.radios.find(r=>r.checked)?.value||''
   if(this.kind==='drop')return this.file
   return this.input.value
 }
 formResetCallback(){this.sfx.reset();
   this.last=-99;this.now=0;this.hot=this.active=this.over=false
   this.engaged=false;this.look=.5;this.pick=this.lastPick=-1
   if(this.kind==='radio'){
     const selected=hours.findIndex(([v])=>v===this.getAttribute('value'))
     this.radios.forEach((el,i)=>el.checked=i===(selected<0?1:selected))
   }else{
     this.input.value=''
     if(this.kind==='drop')this.delivery.clear(true)
     if(this.kind==='password'){this.reveal(false);this.measure()}
     if(this.kind==='search'){this.q('.clear').hidden=true;this.close()}
   }
   this.sync();this.art.reset();this.paint()
 }
 sync(){
   // The prototype password stays in the field, outside form data.
   this.internals.setFormValue(this.kind==='password'?null:this.value)
   this.dirty=true
 }
 emit(type){this.dispatchEvent(new Event(type,{bubbles:true,composed:true}))}
 change(){
   this.last=this.now;this.sync()
   this.emit('input');this.emit('change')
 }
 bind(){
   const q=this.q,input=this.input,k=this.kind
   for(const type of ['input','change'])this.shadowRoot.addEventListener(type,e=>e.stopPropagation())
   if(k==='radio'){
     this.radios.forEach((el,i)=>el.onchange=()=>{
       this.sfx.play(['flap','lamp','growl'][i]);this.change()
     })
   }else if(k==='password'){
     input.onfocus=()=>{this.active=true;this.dirty=true}
     q('.hint').setAttribute('role','status')
     input.oninput=()=>{this.measure();this.last=this.now;this.dirty=true;this.emit('input')}
     input.onchange=()=>this.emit('change')
     input.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()}
     q('.reveal').onpointerdown=e=>e.preventDefault()
     q('.reveal').onclick=()=>{
       const start=input.selectionStart,end=input.selectionEnd
       this.reveal(!this.show)
       if(this.shadowRoot.activeElement===input)input.setSelectionRange(start,end)
     }
     this.section.onfocusout=e=>{
       if(!this.section.contains(e.relatedTarget)){this.active=false;this.reveal(false)}
     }
   }else if(k==='drop'){
     this.delivery=new KaijuDelivery.Delivery(this)
   }else this.bindSearch()
 }
 reveal(yes){
   this.show=yes
   this.input.type=yes?'text':'password'
   this.q('.reveal').setAttribute('aria-label',yes?'Hide password':'Show password')
   this.dirty=true
 }
 // An illustrative, local meter. The text never enters the form value.
 measure(){
   const sample=this.input.value,chars=Array.from(sample),n=chars.length
   const groups=[/[a-z]/,/[A-Z]/,/\d/,/[^a-zA-Z0-9]/].filter(re=>re.test(sample)).length
   const distinct=new Set(chars).size
   const common=/^(password|qwerty|letmein|123456|abcdef|welcome)[!@#.$0-9]*$/i.test(sample)
   const score=Math.min(n,distinct*2)+Math.max(0,groups-1)*1.5
   this.strength=!n?0:common||n<6||distinct<4?1:n>=12&&score>=16?4:score>=12?3:score>=8?2:1
   const hint=this.q('.hint')
   hint.textContent=['Demo only','Weak','Fair','Good','Strong'][this.strength]
   hint.style.setProperty('--fill',this.strength*25+'%')
   hint.classList.toggle('meter',this.strength>0)
 }
 bindSearch(){
   const {input,q}=this,box=q('#options')
   this.options=cast.map((item,i)=>{
     const el=document.createElement('div')
     el.id='result'+i;el.setAttribute('role','option')
     el.innerHTML='<canvas aria-hidden="true" width="144" height="96"></canvas><span>'+item.name+'</span><small>'+item.habitat+'</small>'
     el.onpointermove=e=>{if(e.pointerType==='mouse'&&this.highlight!==i)this.highlightOption(i,false)}
     el.onclick=()=>this.selectMatch(i)
     box.append(el)
     return el
   })
   const empty=document.createElement('div')
   empty.className='empty'
   empty.textContent='No monsters found'
   box.append(empty)
   box.onmousedown=e=>e.preventDefault()
   input.onfocus=()=>{if(this.pick===-1)this.filter()}
   input.onclick=()=>{if(box.hidden)this.filter()}
   input.oninput=()=>{
     this.pick=-1;this.last=this.now;this.sync();this.emit('input')
     this.filter()
   }
   input.onkeydown=e=>{
     if(e.isComposing)return
     if(['ArrowUp','ArrowDown'].includes(e.key)){
       e.preventDefault()
       if(box.hidden)this.filter()
       const n=this.hits.length
       if(!n)return
       const at=this.hits.indexOf(this.highlight)
       const next=at<0?(e.key==='ArrowUp'?n-1:0):(at+(e.key==='ArrowUp'?-1:1)+n)%n
       this.highlightOption(this.hits[next],true)
     }else if(e.key==='Enter'){
       e.preventDefault()
       if(!box.hidden&&this.hits.length)this.selectMatch(this.highlight===-1?this.hits[0]:this.highlight)
     }else if(e.key==='Escape'){
       e.preventDefault()
       if(box.hidden)this.clearSearch()
       this.close()
     }
   }
   q('.clear').onclick=()=>this.clearSearch()
   this.section.onfocusout=e=>{if(!this.section.contains(e.relatedTarget))this.close()}
 }
 paintResults(){
   if(!this.loaded||this.kind!=='search'||this.portraits)return
   this.options.forEach((el,i)=>this.art.portrait(el.firstChild.getContext('2d'),i,72,51,142))
   this.portraits=true
 }
 clearSearch(){
   this.input.value='';this.pick=-1;this.change()
   this.input.focus({preventScroll:true});this.filter()
 }
 filter(){
   const q=this.q,term=this.input.value.trim().toLowerCase()
   this.hits=[]
   this.engaged=true
   this.options.forEach((el,i)=>{
     el.hidden=!cast[i].name.toLowerCase().includes(term)
     if(!el.hidden)this.hits.push(i)
   })
   this.highlightOption(-1,false)
   const n=this.hits.length
   this.look=n?(.23+.6*((term.length*3+n)%7)/6):.91
   const status=n===1?'1 monster':n+' monsters'
   q('.hint').textContent=status
   q('[role=status]').textContent=n?status:'No monsters found'
   q('.empty').hidden=n>0
   q('.clear').hidden=!this.input.value
   const box=q('#options');box.hidden=false;box.scrollTop=0
   this.input.setAttribute('aria-expanded','true')
   this.dirty=true
 }
 highlightOption(i,scroll){
   this.highlight=i
   this.options.forEach((el,j)=>el.setAttribute('aria-selected',String(i===j)))
   if(i<0){this.input.removeAttribute('aria-activedescendant');return}
   const option=this.options[i]
   this.input.setAttribute('aria-activedescendant',option.id)
   const n=this.hits.length
   this.look=n===1?.5:.12+.76*this.hits.indexOf(i)/(n-1)
   if(scroll)option.scrollIntoView({block:'nearest'})
   this.dirty=true
 }
 selectMatch(i){
   this.pick=this.lastPick=i;this.input.value=cast[i].name
   this.q('.clear').hidden=false
   this.close()
   this.q('[role=status]').textContent=cast[i].name+' selected'
   this.change()
 }
 close(){
   this.engaged=false;this.highlight=-1
   this.q('#options').hidden=true
   this.input.setAttribute('aria-expanded','false')
   this.input.removeAttribute('aria-activedescendant')
   this.q('.hint').textContent=this.pick===-1?cast.length+' monsters':cast[this.pick].habitat
   this.dirty=true
 }
 _advance(dt){
   this.now+=dt
   this.delivery?.step()
   this.art.step(dt)
 }
 paint(){
   if(!this.loaded)return
   if(this.still)this.art.step(0)
   this.paintResults()
   this.art.draw();this.dirty=false
 }
 play(){
   if(this.frame)return
   let last=performance.now(),drawn=-100
   const tick=t=>{
     this._advance(Math.max(0,(t-last)/1000));last=t
     if(this.wasStill!==this.still){this.wasStill=this.still;this.art.reset();this.dirty=true}
     if(this.visible!==false&&(this.dirty||(!this.still&&t-drawn>=1000/34))){this.paint();drawn=t}
     this.frame=requestAnimationFrame(tick)
   }
   this.frame=requestAnimationFrame(tick)
 }
 pause(){cancelAnimationFrame(this.frame);this.frame=0}
}
customElements.define(TAG,class extends Control{})
})()
