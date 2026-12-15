// All miniatures see the same soft overhead light and low floor bounce,
// even in the older controls that still run their own animation clocks.
;(()=>{
 const plate=new Image(),express=new Image()
 plate.src=asset('miniatures.webp')
 if(asset.has('express.webp'))express.src=asset('express.webp')
 const shade=document.createElement('canvas')
 shade.width=260;shade.height=68
 const g=shade.getContext('2d')
 g.scale(130,34)
 const light=g.createRadialGradient(1,1,0,1,1,1)
 light.addColorStop(0,'#180e08aa');light.addColorStop(.48,'#20100662');light.addColorStop(1,'#160b0200')
 g.fillStyle=light;g.fillRect(0,0,2,2)
 function ground(g,x,y,w,h,kind){
   if(kind==='heli'||kind==='sub')return
   const car=kind==='bus'||kind==='fire',s=Math.max(2.5,Math.min(h*.27,w*.2))
   g.drawImage(shade,x-.65*w,y-s*(car?.81:.56),w*1.33,s)
 }
 function heli(g,t,x,y,scale,dir){
   g.save();g.translate(x,y);g.scale(-dir*scale,scale);g.rotate(-.07+.046*Math.sin(t*3))
   g.drawImage(plate,418,558,412,202,-14,-11,46,22.5)
   g.lineWidth=.9;g.strokeStyle='#25201c9c';g.beginPath()
   const span=18*Math.cos(t*44)
   g.moveTo(2-span,-8.5);g.lineTo(2+span,-8);g.stroke()
   if(Math.cos(t*7)>.41){g.fillStyle='#e33913';g.fillRect(26,-7,1.7,1.5)}
   g.restore()
 }
 function truck(g,x,y,s,dir,t){
   g.save();g.translate(x,y);g.scale(dir*s,s)
   ground(g,0,0,52,27,'fire')
   g.drawImage(plate,6,562,403,216,-26,-26,52,27)
   if(Math.sin(t*10)>.4){g.fillStyle='#fff3b4';g.fillRect(9,-24,2,2)}
   g.restore()
 }
 function tower(g,w,h,seed){
   g.save()
   if(seed%2)g.scale(-1,1)
   ground(g,0,0,w,h,'office')
   g.drawImage(plate,20,63,383,439,-w*.5,-h,w,h)
   g.restore()
 }
 BlackoutProps={get ready(){return !!plate.naturalWidth},express,ground,heli,truck,tower}
})()
