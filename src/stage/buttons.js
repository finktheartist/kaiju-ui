// One transparent painted plate. Keep the paint, collar shadows and deckled
// edges intact at every scale, including the small cutouts in the pull handle.
(()=>{
const atlas=new Image()
const url=assetURL('../art/props.webp',"kit/").href
const rects={
 lit:[64,4,398,495],dim:[562,4,398,495],wheel:[1021,3,480,484],
 pull:[30,516,474,505],sliderGrip:[651,518,223,498],button:[1024,521,476,491],
 braid:[240,548,56,72]
}
const cache={}
// Draw on load, before the browser captures the initial still.
const ready=new Promise((resolve,reject)=>{
 atlas.onload=resolve;atlas.onerror=reject;atlas.src=url
}).then(()=>{
 for(const [name,rect] of Object.entries(rects)){
   const c=cache[name]=document.createElement('canvas')
   c.width=rect[2];c.height=rect[3]
   c.getContext('2d').drawImage(atlas,...rect,0,0,c.width,c.height)
 }
})
const image=key=>cache[key]
function pulley(g,x,y,bend){
 // The hand-painted rope is repeated between the bracket and the ferrule.
 const o=x-bend
 const span=y-8
 const length=Math.hypot(span,bend)
 g.save();g.translate(o,8);g.rotate(-Math.atan2(bend,span))
 for(let j=0;j<length;j+=9.5){
   const h=Math.min(10,length-j)
   g.drawImage(cache.braid,0,0,56,72*h/10,-3.65,j,7.3,h)
 }
 g.restore()
 g.save();g.translate(x,y);g.rotate(-Math.atan2(bend,span)*.45)
 g.drawImage(cache.pull,-32,-2,64,68)
 g.restore()
}
function dial(g,x,y,r,value){
 g.save();g.translate(x,y)
 g.beginPath();g.arc(.7,1.3,r*.97,0,Math.PI*2);g.fillStyle='#14060063';g.fill()
 g.rotate((value-.5)*Math.PI*1.52)
 g.drawImage(cache.wheel,-r,-r,2*r,2*r)
 g.restore()
}
function lamps(host){
 const lamps=host.inputs
 for(const [i,radio] of lamps.entries()){
   const lamp=radio.nextElementSibling
   const g=lamp.getContext('2d')
   g.clearRect(0,0,230,340)
   g.fillStyle='#302518';g.fillRect(111,0,8,34)
   const art=i<host.n?cache.lit:cache.dim
   if(art)g.drawImage(art,2,26,226,281)
 }
}
function buttons(root){
 for(const button of root.querySelectorAll('.circle,.switch i')){
   const c=document.createElement('canvas')
   c.width=216;c.height=216;c.setAttribute('aria-hidden','true')
   c.getContext('2d').drawImage(cache.button,0,0,216,216)
   button.prepend(c)
 }
}
KaijuProps={ready,image,rope:pulley,dial,lamps,buttons}
})()
